// The panel (controller). Everything the extension does while active runs
// here: reading the bot tab, the queue, and one action loop per driving tab.
// The manual controls are therefore always on screen while a task runs, and
// closing the panel stops every task.

import { api } from '../lib/browser-api.js';
import { SITE_ACCESS, getStatus } from '../background/activate.js';
import { PLATFORMS, platformOf } from '../adapters/platforms.js';
import { createBot } from '../controller/bot.js';
import { checkAction } from '../controller/guard.js';
import { PANEL_WINDOW } from '../controller/layout.js';
import { Loop } from '../controller/loop.js';
import { DEFAULTS, ENDPOINTS, askModel, ensureLoaded, listModels, recommend, systemMemory } from '../controller/model.js';
import { createPage, drivingTabs } from '../controller/page.js';
import { MAX_TABS, addBlocks, nextFor, parseBlock } from '../controller/queue.js';

const $ = (id) => document.getElementById(id);
const make = (tag, props, ...children) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
};

// Only one panel is in control at a time: the sidebar, or the control panel
// in its own window. The control panel takes over when it opens. The panel that
// loses control reloads and waits here, and never takes it back by itself, so
// two control panels cannot fight over it.
const takeOver = location.href.endsWith(PANEL_WINDOW) && performance.getEntriesByType('navigation')[0].type !== 'reload';
const waiting = setTimeout(() => ($('elsewhere').hidden = false), 300);
await new Promise((resolve) => {
  navigator.locks
    .request('fenrir-controller', { steal: takeOver }, () => (resolve(), new Promise(() => {})))
    .catch(() => location.reload());
});
clearTimeout(waiting);
$('elsewhere').hidden = true;
$('app').hidden = false;

const settings = await api.storage.local.get({ ...DEFAULTS, platform: PLATFORMS[0].id, custom: { homeUrl: '', input: '', reply: '' }, handled: [], autoRun: false });
// Write only what changed, so nothing else in storage is overwritten.
async function save(change) {
  Object.assign(settings, change);
  await api.storage.local.set(change);
}

let { active, notice } = await api.storage.session.get({ active: false, notice: '' });
let review = false;
let selected = 1;
let driving = 0;
let botState = 'closed';
let loaded = null; // the bot instruction shown in the instruction box
const queue = [];
const runs = new Map(); // driving tab number -> { loop, item }
const handled = new Set(settings.handled); // blocks from the bot tab that must not run again
const bot = createBot(api, () => platformOf(settings));

const busy = (tab) => runs.has(tab) && runs.get(tab).loop.status !== 'idle';

function remember(key) {
  if (!key) return;
  handled.add(key);
  save({ handled: [...handled].slice(-300) });
}

async function draftToBot(text) {
  const { state, error } = await bot.draft(text);
  $('bot-note').textContent = error ?? (state === 'open' ? 'It is in the chat box. Press send there when you are ready.' : 'The bot tab is not open on your assistant.');
}

// Start whatever can start: one task per driving tab.
function pump() {
  for (let tab = 1; tab <= MAX_TABS; tab++) {
    const item = !busy(tab) && nextFor(queue, tab);
    if (!item) continue;
    item.state = 'running';
    const loaded = ensureLoaded(settings).catch(() => {});
    const loop = new Loop({
      nextAction: async (context, signal) => (await loaded, askModel({ ...settings, ...context, signal })),
      page: createPage(api, tab),
      check: checkAction,
      onChange: render,
    });
    loop.reviewEachStep = review;
    runs.set(tab, { loop, item });
    loop.start(item.instruction).then(({ outcome, summary }) => {
      queue.splice(queue.indexOf(item), 1);
      remember(item.key);
      // Report back as a draft. The user sends it.
      if (item.source === 'bot') draftToBot(`AI-Ranger result (${outcome}) for "${item.instruction.slice(0, 80)}": ${summary}`);
      pump();
      render();
    });
  }
}

const STATUS = {
  idle: 'Idle',
  running: 'Working',
  paused: 'Paused. Waiting for Proceed.',
  review: 'Waiting for Proceed.',
  confirm: 'Waiting for Confirm to submit.',
  question: 'Waiting for your answer.',
};
const BOT = {
  closed: 'Not open',
  elsewhere: `Open, but not on ${platformOf(settings).name}`,
  unreadable: 'Open, but it cannot be read',
  open: 'Open',
};

let shown = null;

function render() {
  const loop = runs.get(selected)?.loop;
  const status = loop?.status ?? 'idle';
  const task = loop?.task;
  $('status').textContent = status === 'running' && loop.pauseRequested ? 'Pausing before the next step' : STATUS[status];

  $('stop').disabled = status === 'idle';
  $('pause').disabled = status !== 'running' || loop.pauseRequested;
  $('proceed').disabled = !['paused', 'review'].includes(status);
  $('confirm-submit').disabled = status !== 'confirm';
  $('skip').disabled = !task?.pending || status === 'question';
  $('review').setAttribute('aria-pressed', review);
  $('auto').setAttribute('aria-pressed', settings.autoRun);
  $('question').hidden = status !== 'question';
  // Activate also brings back a window the user closed.
  $('activate').hidden = active && botState !== 'closed' && driving > 0;
  $('deactivate').hidden = !active;
  // Moving the panel to its own window ends the tasks running in this one.
  $('arrange').disabled = !active || ([...runs.keys()].some(busy) && !location.search);
  $('notice').hidden = !notice;
  $('notice').textContent = notice;

  const pending = status === 'idle' ? null : task?.pending;
  $('pending').hidden = !pending;
  $('pending').textContent = pending ? [pending.text, pending.reason, pending.about && `Why: ${pending.about}`].filter(Boolean).join('\n') : '';
  $('edit').hidden = pending?.typing == null;
  // Fill the box once, so a redraw does not undo what the user typed.
  if (pending !== shown) $('edit-text').value = pending?.typing ?? '';
  shown = pending;

  $('log').replaceChildren(
    ...(task?.history ?? []).map((entry) => make('li', { textContent: `${entry.text}: ${entry.result}${entry.about ? `\nWhy: ${entry.about}` : ''}` }))
  );
  $('result').textContent = task?.result?.summary ?? '';

  $('bot-status').textContent = BOT[botState] + (botState === 'open' ? (active ? ', listening' : ', not listening') : '');
  $('summons-status').textContent = driving === 0 ? 'Not open' : driving === 1 ? 'Open, 1 tab' : `Open, ${driving} tabs`;

  $('queue-empty').hidden = queue.length > 0;
  $('queue').replaceChildren(
    ...queue.map((item) => {
      const state = { queued: 'waiting for its tab', held: 'on hold', running: 'running' }[item.state];
      const run = make('button', { type: 'button', textContent: 'Run', hidden: item.state !== 'held' });
      const remove = make('button', { type: 'button', textContent: 'Remove', hidden: item.state === 'running' });
      run.addEventListener('click', () => ((item.state = 'queued'), pump(), render()));
      remove.addEventListener('click', () => {
        queue.splice(queue.indexOf(item), 1);
        remember(item.key);
        if (item === loaded && $('instructions').value === item.instruction) $('instructions').value = '';
        render();
      });
      return make('li', {}, `Tab ${item.tab}, ${state}: ${item.instruction} `, run, remove);
    })
  );

  const tabs = Math.max(1, driving, ...runs.keys(), ...queue.map((item) => item.tab));
  $('slots').replaceChildren(
    ...Array.from({ length: tabs }, (_, i) => {
      const s = runs.get(i + 1)?.loop.status ?? 'idle';
      const label = { idle: 'idle', running: 'working' }[s] ?? 'waiting for you';
      const chip = make('button', { type: 'button', textContent: `Tab ${i + 1}: ${label}`, className: s === 'idle' || s === 'running' ? '' : 'confirm' });
      chip.dataset.tab = i + 1;
      chip.setAttribute('aria-pressed', selected === i + 1);
      chip.addEventListener('click', () => ((selected = i + 1), render()));
      return chip;
    })
  );
  requestAnimationFrame(drawBeams);
}

// The beam: a moving line from the bots to each page a bot's task is driving.
function drawBeams() {
  const frame = $('beams').getBoundingClientRect();
  const from = $('bot-status').getBoundingClientRect();
  $('beams').replaceChildren();
  for (const [tab, { loop, item }] of runs) {
    const chip = document.querySelector(`#slots [data-tab="${tab}"]`);
    if (loop.status === 'idle' || item.source !== 'bot' || !chip) continue;
    const to = chip.getBoundingClientRect();
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    for (const [name, value] of Object.entries({ x1: from.left + 20 - frame.left, y1: from.bottom + 4 - frame.top, x2: to.left + to.width / 2 - frame.left, y2: to.top - frame.top })) {
      line.setAttribute(name, value);
    }
    $('beams').append(line);
  }
}

// Task controls. They act on the chosen driving tab.
const current = () => runs.get(selected)?.loop;
// Show a new bot instruction in the instruction box, unless the user has
// typed something of their own there.
function load(item) {
  const box = $('instructions');
  if (box.value.trim() && box.value !== loaded?.instruction) return;
  box.value = item.instruction;
  loaded = item;
  selected = item.tab;
}

$('start').addEventListener('click', () => {
  const { tab, instruction } = parseBlock($('instructions').value);
  if (!instruction) return;
  // A bot instruction waiting here runs as it now reads, and its result
  // still goes back to the bot.
  const from = loaded?.state === 'held' && queue.includes(loaded) ? loaded : null;
  if (from) queue.splice(queue.indexOf(from), 1);
  loaded = null;
  queue.push({ key: from?.key ?? null, instruction, tab: tab ?? selected, state: 'queued', source: from ? 'bot' : 'panel' });
  selected = tab ?? selected;
  pump();
  render();
});
$('stop').addEventListener('click', () => current()?.stop());
$('pause').addEventListener('click', () => current()?.pause());
$('proceed').addEventListener('click', () => current()?.proceed($('edit').hidden ? undefined : $('edit-text').value));
$('confirm-submit').addEventListener('click', () => current()?.confirm());
$('skip').addEventListener('click', () => current()?.skip());
// Auto mode: new bot instructions start by themselves.
$('auto').addEventListener('click', () => save({ autoRun: !settings.autoRun }).then(render));
$('review').addEventListener('click', () => {
  review = !review;
  for (const { loop } of runs.values()) loop.reviewEachStep = review;
  render();
});
$('send-answer').addEventListener('click', () => {
  current()?.answer($('answer').value.trim());
  $('answer').value = '';
});
$('ask-bot').addEventListener('click', () => draftToBot(`Question from AI-Ranger: ${current()?.task?.pending?.text.replace(/^ask: /, '')}`));
$('draft-bot').addEventListener('click', () => $('bot-message').value.trim() && draftToBot($('bot-message').value));

// Activate, the same as the toolbar button. Firefox only shows its question
// about websites straight from the click.
$('activate').addEventListener('click', () => {
  api.permissions.request(SITE_ACCESS).then(() => api.runtime.sendMessage({ type: 'activate' }));
});

// Deactivate: stop everything and stop listening to the bot tab.
$('deactivate').addEventListener('click', async () => {
  await api.storage.session.set({ active: false });
  for (const { loop } of runs.values()) loop.stop();
  for (const item of queue) if (item.state === 'queued') item.state = 'held';
  render();
});
api.storage.onChanged.addListener((changes, area) => {
  if (area !== 'session') return;
  if (changes.notice) notice = changes.notice.newValue;
  if (changes.active) active = changes.active.newValue;
  tick();
});

// The quadrant layout. The background script does it, because the sidebar
// closes when the control panel moves to its own window.
$('arrange').addEventListener('click', () => {
  api.runtime.sendMessage({
    type: 'arrange',
    area: { left: screen.availLeft ?? 0, top: screen.availTop ?? 0, width: screen.availWidth, height: screen.availHeight },
    lemonadeUrl: `${new URL(settings.endpoint).origin}/`,
  });
  if (!location.href.endsWith(PANEL_WINDOW)) api.sidebarAction.close();
});

// Assistant settings.
$('platform').replaceChildren(...PLATFORMS.map(({ id, name }) => new Option(name, id)), new Option('Another assistant', 'custom'));
$('platform').value = settings.platform;
for (const [id, key] of [['custom-url', 'homeUrl'], ['custom-input', 'input'], ['custom-reply', 'reply']]) {
  $(id).value = settings.custom[key] ?? '';
  $(id).addEventListener('change', () => save({ custom: { ...settings.custom, [key]: $(id).value.trim() } }));
}
$('custom').hidden = settings.platform !== 'custom';
$('platform').addEventListener('change', () => {
  save({ platform: $('platform').value });
  $('custom').hidden = settings.platform !== 'custom';
});

// Lemonade and model settings.
async function checkLemonade() {
  // Try the address in the box first, then Lemonade's usual ports.
  for (const endpoint of new Set([$('endpoint').value.trim(), ...ENDPOINTS])) {
    try {
      const models = await listModels(endpoint);
      const memory = await systemMemory(endpoint).catch(() => null);
      const suggested = recommend(models, memory, settings.memoryShare);
      const model = models.some(({ id }) => id === settings.model) ? settings.model : suggested;
      $('endpoint').value = endpoint;
      $('model').replaceChildren(...models.map(({ id, size }) => new Option(`${id} (${size} GB)`, id, false, id === model)));
      await save({ endpoint, model });
      $('model-status').textContent = models.length
        ? `Connected. ${models.length} usable model(s).`
        : 'Connected, but Lemonade has no Gemma, Llama, or Phi model. Download one in Lemonade, then check again.';
      $('system').textContent = memory && suggested ? `This computer has ${Math.round(memory)} GB of memory. The largest downloaded model within the memory setting is ${suggested}.` : '';
      return;
    } catch (error) {
      $('model-status').textContent = `Could not reach Lemonade: ${error.message}`;
    }
  }
}

$('endpoint').value = settings.endpoint;
$('share').value = settings.memoryShare;
$('ctx').value = settings.ctxSize;
$('check-model').addEventListener('click', checkLemonade);
$('model').addEventListener('change', () => save({ model: $('model').value }));
$('ctx').addEventListener('change', () => save({ ctxSize: Number($('ctx').value) }));
$('share').addEventListener('change', async () => {
  // A new memory setting chooses the model again.
  await save({ memoryShare: Number($('share').value), model: '' });
  checkLemonade();
});

// Look at the tabs, and read the bot tab while active.
let ticking = false;
async function tick() {
  if (ticking) return;
  ticking = true;
  try {
    driving = (await drivingTabs(api)).length;
    if (active) {
      const { state, blocks = [], error } = await bot.scan();
      botState = state;
      if (error) $('bot-note').textContent = error;
      for (const item of addBlocks(queue, blocks, handled)) {
        // Old blocks stay on hold. A new one is shown in the instruction box,
        // and starts by itself only in auto mode.
        if (item.state !== 'queued') continue;
        load(item);
        if (!settings.autoRun) item.state = 'held';
      }
      pump();
    } else {
      botState = (await getStatus(api)).botTabOpen ? 'open' : 'closed';
    }
  } finally {
    ticking = false;
  }
  render();
}

$('version').textContent = `Version ${api.runtime.getManifest().version}`;
render();
tick();
setInterval(tick, 2000);
checkLemonade();
