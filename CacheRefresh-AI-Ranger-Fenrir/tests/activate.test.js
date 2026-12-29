import test from 'node:test';
import assert from 'node:assert/strict';

import {
  activate,
  getStatus,
  glowIfSummoned,
  BOT_CONTAINER,
  SUMMONS_CONTAINER,
  SUMMONS_PAGE,
} from '../src/background/activate.js';

// A small stand-in for the parts of the extension API that activate uses.
function fakeApi() {
  const state = { containers: [], tabs: [], glowed: [], calls: [], nextId: 1, siteAccess: true };
  const addTab = (cookieStoreId, url, windowId) => {
    const tab = { id: state.nextId++, cookieStoreId, url, windowId };
    state.tabs.push(tab);
    return tab;
  };
  const api = {
    contextualIdentities: {
      query: async ({ name }) => state.containers.filter((c) => c.name === name),
      create: async (spec) => {
        const container = { ...spec, cookieStoreId: `firefox-container-${state.nextId++}` };
        state.containers.push(container);
        return container;
      },
      update: async (cookieStoreId, change) =>
        Object.assign(state.containers.find((c) => c.cookieStoreId === cookieStoreId), change),
    },
    tabs: {
      query: async ({ cookieStoreId }) => state.tabs.filter((t) => t.cookieStoreId === cookieStoreId),
      update: async (id, change) => state.calls.push(['tabs.update', id, change]),
    },
    windows: {
      create: async ({ url, cookieStoreId }) => {
        const windowId = state.nextId++;
        addTab(cookieStoreId, url, windowId);
        return { id: windowId };
      },
      update: async (id, change) => state.calls.push(['windows.update', id, change]),
    },
    scripting: {
      insertCSS: async (details) => {
        if (!state.siteAccess) throw new Error('Missing host permission for the tab');
        state.glowed.push(details);
      },
    },
  };
  return { api, state };
}

const options = { botUrl: 'https://assistant.example/' };
const container = (state, spec) => state.containers.find((c) => c.name === spec.name);

test('first activate creates two different containers, each with its own window', async () => {
  const { api, state } = fakeApi();
  await activate(api, options);

  const bot = container(state, BOT_CONTAINER);
  const summons = container(state, SUMMONS_CONTAINER);
  assert.equal(state.containers.length, 2);
  assert.notEqual(bot.cookieStoreId, summons.cookieStoreId);

  const botTabs = state.tabs.filter((t) => t.cookieStoreId === bot.cookieStoreId);
  const drivingTabs = state.tabs.filter((t) => t.cookieStoreId === summons.cookieStoreId);
  assert.deepEqual(botTabs.map((t) => t.url), [options.botUrl]);
  assert.deepEqual(drivingTabs.map((t) => t.url), [SUMMONS_PAGE]);
  assert.notEqual(botTabs[0].windowId, drivingTabs[0].windowId);
});

test('activating again opens nothing new and brings both to the front', async () => {
  const { api, state } = fakeApi();
  await activate(api, options);
  const [driving, bot] = state.tabs;
  state.calls.length = 0;

  await activate(api, options);

  assert.equal(state.containers.length, 2);
  assert.equal(state.tabs.length, 2);
  assert.deepEqual(state.calls, [
    ['tabs.update', driving.id, { active: true }],
    ['windows.update', driving.windowId, { focused: true }],
    ['tabs.update', bot.id, { active: true }],
    ['windows.update', bot.windowId, { focused: true }],
  ]);
});

test('only tabs in the summons container get the glow', async () => {
  const { api, state } = fakeApi();
  await activate(api, options);
  const summons = container(state, SUMMONS_CONTAINER);
  const bot = container(state, BOT_CONTAINER);
  const drivingTab = state.tabs.find((t) => t.cookieStoreId === summons.cookieStoreId);
  const botTab = state.tabs.find((t) => t.cookieStoreId === bot.cookieStoreId);
  const ordinaryTab = { id: 99, cookieStoreId: 'firefox-default' };

  assert.equal(await glowIfSummoned(api, drivingTab), true);
  assert.equal(await glowIfSummoned(api, botTab), false);
  assert.equal(await glowIfSummoned(api, ordinaryTab), false);
  assert.deepEqual(state.glowed.map((g) => g.target.tabId), [drivingTab.id]);
  assert.equal(state.glowed[0].func, undefined);
});

test('before the first activate no tab gets the glow', async () => {
  const { api, state } = fakeApi();
  assert.equal(await glowIfSummoned(api, { id: 1, cookieStoreId: 'firefox-default' }), false);
  assert.equal(state.containers.length, 0);
});

test('without access to websites the glow is skipped without an error', async () => {
  const { api, state } = fakeApi();
  await activate(api, options);
  state.siteAccess = false;
  const drivingTab = state.tabs.find((t) => t.cookieStoreId === container(state, SUMMONS_CONTAINER).cookieStoreId);

  assert.equal(await glowIfSummoned(api, drivingTab), false);
});

test('a closed bot tab is reopened in the bot container, not the summons container', async () => {
  const { api, state } = fakeApi();
  await activate(api, options);
  const bot = container(state, BOT_CONTAINER);
  state.tabs = state.tabs.filter((t) => t.cookieStoreId !== bot.cookieStoreId);

  await activate(api, options);

  assert.equal(state.tabs.filter((t) => t.cookieStoreId === bot.cookieStoreId).length, 1);
  assert.equal(state.tabs.length, 2);
});

test('status reports what is open', async () => {
  const { api } = fakeApi();
  assert.deepEqual(await getStatus(api), { botTabOpen: false, drivingTabs: 0 });
  await activate(api, options);
  assert.deepEqual(await getStatus(api), { botTabOpen: true, drivingTabs: 1 });
});

test('a summons container from an earlier version gets the new color and icon', async () => {
  const { api, state } = fakeApi();
  state.containers.push({ name: SUMMONS_CONTAINER.name, color: 'orange', icon: 'fence', cookieStoreId: 'firefox-container-old' });
  await activate(api, options);

  const summons = container(state, SUMMONS_CONTAINER);
  assert.equal(state.containers.length, 2);
  assert.equal(summons.cookieStoreId, 'firefox-container-old');
  assert.equal(summons.color, 'green');
  assert.equal(summons.icon, 'tree');
});
