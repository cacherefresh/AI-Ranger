// Sidebar (controller panel).
//
// The instruction area and the manual controls are still disabled in
// sidebar.html and nothing here enables them. This script shows the version
// and whether the bot tab and the summons window are open.

import { api } from '../lib/browser-api.js';
import { getStatus } from '../background/activate.js';

document.getElementById('version').textContent = `Version ${api.runtime.getManifest().version}`;

async function showStatus() {
  const { botTabOpen, drivingTabs } = await getStatus(api);
  document.getElementById('bot-status').textContent = botTabOpen ? 'Open' : 'Not open';
  document.getElementById('summons-status').textContent =
    drivingTabs === 0 ? 'Not open' : drivingTabs === 1 ? 'Open, 1 tab' : `Open, ${drivingTabs} tabs`;
}

api.tabs.onCreated.addListener(showStatus);
api.tabs.onRemoved.addListener(showStatus);
showStatus();
