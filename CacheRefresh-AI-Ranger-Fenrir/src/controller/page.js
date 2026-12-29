// Access to the driving tab: the active tab of the summons window.

import { findTabs, SUMMONS_CONTAINER } from '../background/activate.js';
import { SENSITIVE } from './guard.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createPage(api) {
  async function drivingTab() {
    const tabs = await findTabs(api, SUMMONS_CONTAINER);
    const tab = tabs.find((t) => t.active) ?? tabs[0];
    if (!tab) throw new Error('The summons window is not open. Click the toolbar button to activate.');
    return tab;
  }

  async function loaded(tabId) {
    for (let waited = 0; waited < 15000; waited += 200) {
      if ((await api.tabs.get(tabId)).status === 'complete') return;
      await sleep(200);
    }
  }

  // Run one of the driver's functions in the page.
  async function drive(tabId, method, args) {
    const run = async (injection) => {
      const [{ result, error }] = await api.scripting.executeScript({ target: { tabId }, ...injection });
      // Firefox reports an error from the page here and does not reject.
      if (error) throw new Error(error.message ?? String(error));
      return result;
    };
    await run({ files: ['/src/content/driver.js'] });
    return run({
      func: (name, list) => globalThis.fenrirDriver[name](...list),
      args: [method, args],
    });
  }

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
