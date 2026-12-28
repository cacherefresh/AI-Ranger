// Background script. The extension does nothing until the user clicks the
// toolbar button (Activate).

import { api, openPanel } from '../lib/browser-api.js';
import { PLATFORMS } from '../adapters/platforms.js';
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
  asked
    .then(() => activate(api, { botUrl: PLATFORMS[0].homeUrl }))
    .catch((error) => console.error('Activate failed:', error));
});

// Mark pages in the summons container as they load.
api.tabs.onUpdated.addListener((tabId, change, tab) => glowIfSummoned(api, tab), {
  properties: ['status'],
});
