// Background script. The extension does nothing until the user clicks the
// toolbar button (Activate).

import { api, openPanel } from '../lib/browser-api.js';
import { platformOf } from '../adapters/platforms.js';
import { arrange } from '../controller/layout.js';
import { activate, glowIfSummoned, SITE_ACCESS } from './activate.js';

const manifest = api.runtime.getManifest();
console.log(`${manifest.name} background started, version ${manifest.version}`);

api.action.onClicked.addListener(() => {
  // Firefox only allows these two calls straight from the click, so neither
  // is awaited before the other is made.
  openPanel();
  const asked = api.permissions.request(SITE_ACCESS);

  // If the user declines access to websites, everything still opens. Only the
  // glow on websites is missing.
  // "active" lasts until Firefox closes or the user clicks Deactivate.
  asked
    .then(() => api.storage.session.set({ active: true }))
    .then(() => api.storage.local.get(['platform', 'custom']))
    .then((settings) => activate(api, { botUrl: platformOf(settings).homeUrl }))
    .catch((error) => console.error('Activate failed:', error));
});

// Mark pages in the summons container as they load.
api.tabs.onUpdated.addListener((tabId, change, tab) => glowIfSummoned(api, tab), {
  properties: ['status'],
});

// The panel asks for the quadrant layout here, because the sidebar closes
// itself when the control panel moves to a window of its own.
api.runtime.onMessage.addListener((message) => {
  if (message?.type === 'arrange') return arrange(api, message.area, message.lemonadeUrl);
});
