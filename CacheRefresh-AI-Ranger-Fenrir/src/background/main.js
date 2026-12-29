// Background script. The extension does nothing until the user clicks the
// toolbar button (Activate).

import { api, openPanel } from '../lib/browser-api.js';
import { platformOf } from '../adapters/platforms.js';
import { arrange } from '../controller/layout.js';
import { activate, glowIfSummoned, SITE_ACCESS } from './activate.js';

const manifest = api.runtime.getManifest();
console.log(`${manifest.name} background started, version ${manifest.version}`);

// Tell the user something in the panel. An empty text clears it.
const notice = (text) => api.storage.session.set({ notice: text });

// Open whatever is missing and start listening. "active" lasts until Firefox
// closes or the user clicks Deactivate. If the user declined access to
// websites, everything still opens, but websites cannot be read or driven.
async function start() {
  await api.storage.session.set({ active: true, notice: '' });
  const settings = await api.storage.local.get(['platform', 'custom']);
  await activate(api, { botUrl: platformOf(settings).homeUrl });
}

const failed = (what) => (error) => {
  console.error(`${what} failed:`, error);
  return notice(`${what} did not work: ${error.message}`);
};

api.action.onClicked.addListener(() => {
  // Firefox only allows these two calls straight from the click, so neither
  // is awaited before the other is made.
  openPanel();
  const asked = api.permissions.request(SITE_ACCESS);
  asked.then(start).catch(failed('Activate'));
});

// Mark pages in the summons container as they load.
api.tabs.onUpdated.addListener((tabId, change, tab) => glowIfSummoned(api, tab), {
  properties: ['status'],
});

// The panel's own Activate and Arrange windows buttons. Arranging is done
// here, because the sidebar closes itself when the control panel moves to a
// window of its own.
api.runtime.onMessage.addListener((message) => {
  if (message?.type === 'activate') return start().catch(failed('Activate'));
  if (message?.type === 'arrange') {
    return start()
      .then(() => arrange(api, message.area, message.lemonadeUrl))
      .then((placed) => placed || notice('Your desktop does not let Firefox place its windows, so they may be on top of each other. The help page says how to put them in the four corners.'))
      .catch(failed('Arrange windows'));
  }
});
