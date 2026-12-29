// Sidebar (controller panel). The action loop runs here, in the panel, so the
// manual controls are always on screen while a task runs. Closing the panel
// stops the task.

import { api } from '../lib/browser-api.js';
import { getStatus } from '../background/activate.js';
import { Loop } from '../controller/loop.js';
import { checkAction } from '../controller/guard.js';
import { createPage } from '../controller/page.js';
import { DEFAULTS, ENDPOINTS, askModel, listModels } from '../controller/model.js';

const $ = (id) => document.getElementById(id);
const settings = await api.storage.local.get(DEFAULTS);

const loop = new Loop({
  nextAction: (context, signal) => askModel({ ...settings, ...context, signal }),
  page: createPage(api),
  check: checkAction,
  onChange: render,
});

const STATUS = {
  idle: 'Idle',
  running: 'Working',
  paused: 'Paused. Waiting for Proceed.',
  review: 'Waiting for Proceed.',
  confirm: 'Waiting for Confirm to submit.',
  question: 'Waiting for your answer.',
};

let shown = null;

function render() {
  const { status, task } = loop;
  const idle = status === 'idle';
  $('status').textContent = status === 'running' && loop.pauseRequested ? 'Pausing before the next step' : STATUS[status];

  $('start').disabled = !idle;
  $('instructions').readOnly = !idle;
  $('stop').disabled = idle;
  $('pause').disabled = status !== 'running' || loop.pauseRequested;
  $('proceed').disabled = !['paused', 'review'].includes(status);
  $('confirm-submit').disabled = status !== 'confirm';
  $('skip').disabled = !task?.pending || status === 'question';
  $('review').setAttribute('aria-pressed', loop.reviewEachStep);
  $('question').hidden = status !== 'question';

  const pending = task?.pending;
  $('pending').hidden = !pending;
  $('pending').textContent = pending ? [pending.text, pending.reason, pending.about && `Why: ${pending.about}`].filter(Boolean).join('\n') : '';
  $('edit').hidden = pending?.typing == null;
  // Fill the box once, so a redraw does not undo what the user typed.
  if (pending !== shown) $('edit-text').value = pending?.typing ?? '';
  shown = pending;

  $('log').replaceChildren(
    ...(task?.history ?? []).map((entry) => Object.assign(document.createElement('li'), { textContent: `${entry.text}: ${entry.result}${entry.about ? `\nWhy: ${entry.about}` : ''}` }))
  );
  $('result').textContent = task?.result?.summary ?? '';
}

$('start').addEventListener('click', () => {
  const instruction = $('instructions').value.trim();
  if (instruction) loop.start(instruction);
});
$('stop').addEventListener('click', () => loop.stop());
$('pause').addEventListener('click', () => loop.pause());
$('proceed').addEventListener('click', () => loop.proceed($('edit').hidden ? undefined : $('edit-text').value));
$('confirm-submit').addEventListener('click', () => loop.confirm());
$('skip').addEventListener('click', () => loop.skip());
$('review').addEventListener('click', () => {
  loop.reviewEachStep = !loop.reviewEachStep;
  render();
});
$('send-answer').addEventListener('click', () => {
  loop.answer($('answer').value.trim());
  $('answer').value = '';
});

// Local model settings.
async function save(change) {
  Object.assign(settings, change);
  await api.storage.local.set(settings);
}

async function checkLemonade() {
  // Try the address in the box first, then Lemonade's usual ports.
  for (const endpoint of new Set([$('endpoint').value.trim(), ...ENDPOINTS])) {
    try {
      const models = await listModels(endpoint);
      $('endpoint').value = endpoint;
      $('model').replaceChildren(...models.map((id) => new Option(id, id, false, id === settings.model)));
      await save({ endpoint, model: $('model').value });
      $('model-status').textContent = models.length
        ? `Connected. ${models.length} usable model(s).`
        : 'Connected, but Lemonade has no Gemma, Llama, or Phi model. Download one in Lemonade, then check again.';
      return;
    } catch (error) {
      $('model-status').textContent = `Could not reach Lemonade: ${error.message}`;
    }
  }
}

$('endpoint').value = settings.endpoint;
$('check-model').addEventListener('click', checkLemonade);
$('model').addEventListener('change', () => save({ model: $('model').value }));

// Tabs.
async function showTabs() {
  const { botTabOpen, drivingTabs } = await getStatus(api);
  $('bot-status').textContent = botTabOpen ? 'Open' : 'Not open';
  $('summons-status').textContent = drivingTabs === 0 ? 'Not open' : drivingTabs === 1 ? 'Open, 1 tab' : `Open, ${drivingTabs} tabs`;
}

api.tabs.onCreated.addListener(showTabs);
api.tabs.onRemoved.addListener(showTabs);

$('version').textContent = `Version ${api.runtime.getManifest().version}`;
render();
showTabs();
checkLemonade();
