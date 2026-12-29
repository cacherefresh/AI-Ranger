// Access to the driving tabs: the tabs in the summons container.

import { findTabs, SUMMONS_CONTAINER, SUMMONS_PAGE } from '../background/activate.js';
import { runInTab } from '../lib/browser-api.js';
import { MAX_TABS } from './queue.js';
import { SENSITIVE } from './guard.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The driving tabs, in order. Tab 1 is the first tab of the summons window.
export async function drivingTabs(api) {
  const tabs = await findTabs(api, SUMMONS_CONTAINER);
  return tabs.sort((x, y) => x.windowId - y.windowId || x.index - y.index).slice(0, MAX_TABS);
}

// `slot` is the driving tab's number. The page keeps to the tab it first
// used, so make a new page for each task.
export function createPage(api, slot = 1) {
  let tabId = null;

  async function drivingTab() {
    if (tabId != null) return api.tabs.get(tabId).catch(() => Promise.reject(new Error('The driving tab was closed.')));
    const tabs = await drivingTabs(api);
    if (!tabs.length) throw new Error('The summons window is not open. Click the toolbar button to activate.');
    // Open more driving tabs when the task names one that is not there yet.
    while (tabs.length < slot) {
      tabs.push(await api.tabs.create({ windowId: tabs[0].windowId, cookieStoreId: tabs[0].cookieStoreId, url: SUMMONS_PAGE, active: false }));
    }
    tabId = tabs[slot - 1].id;
    return tabs[slot - 1];
  }

  async function loaded(id) {
    for (let waited = 0; waited < 15000; waited += 200) {
      if ((await api.tabs.get(id)).status === 'complete') return;
      await sleep(200);
    }
  }

  const drive = (id, method, args) => runInTab(api, id, '/src/content/driver.js', 'fenrirDriver', method, args);

  return {
    async snapshot() {
      const tab = await drivingTab();
      await loaded(tab.id);
      try {
        return await drive(tab.id, 'snapshot', [SENSITIVE.source]);
      } catch (error) {
        console.warn('Could not read the page:', error);
        const { url = '', title = '' } = await api.tabs.get(tab.id);
        return { url, title, elements: [], text: '', error: 'This page cannot be read or driven. Use navigate to open a website.' };
      }
    },

    // Scroll to the element and flash it, so the user can see what is next.
    async show(action) {
      const tab = await drivingTab();
      await Promise.race([drive(tab.id, 'show', [action.element]), sleep(1000)]).catch(() => {});
    },

    async perform(action, confirmed) {
      const tab = await drivingTab();
      if (action.name === 'wait') return sleep(1500).then(() => ({}));
      if (action.name === 'navigate') {
        await api.tabs.update(tab.id, { url: action.url });
        await sleep(300);
        await loaded(tab.id);
        return {};
      }
      // A click that loads a new page ends the script before it can answer.
      // Firefox then either rejects or never answers, so watch for the load
      // and do not wait forever.
      const pageChanged = ['click', 'press_enter'].includes(action.name);
      let onLoading;
      const loading = new Promise((resolve) => {
        onLoading = (tabId, { status }) => tabId === tab.id && status === 'loading' && resolve({});
      });
      if (pageChanged) api.tabs.onUpdated.addListener(onLoading);
      try {
        return await Promise.race([
          loading,
          drive(tab.id, 'perform', [action, confirmed, SENSITIVE.source]),
          sleep(5000).then(() => (pageChanged ? {} : { error: 'the page did not answer' })),
        ]);
      } catch (error) {
        return pageChanged ? {} : { error: error.message };
      } finally {
        api.tabs.onUpdated.removeListener(onLoading);
      }
    },
  };
}
