// Access to the bot tab: the one tab the extension opened in its bot
// container. Tabs anywhere else are never read.

import { BOT_CONTAINER, findTabs } from '../background/activate.js';
import { onPlatform } from '../adapters/platforms.js';
import { runInTab } from '../lib/browser-api.js';

// `getPlatform` returns the platform chosen in the settings.
export function createBot(api, getPlatform) {
  async function call(method, ...args) {
    const platform = getPlatform();
    const [tab] = (await findTabs(api, BOT_CONTAINER)).sort((a, b) => a.id - b.id);
    if (!tab) return { state: 'closed' };
    // If the bot tab wandered off to another site, nothing there is read.
    if (!onPlatform(platform, tab.url)) return { state: 'elsewhere' };
    const adapter = { input: platform.input, reply: platform.reply, own: platform.own, homePath: new URL(platform.homeUrl).pathname };
    try {
      return { state: 'open', title: tab.title, ...(await runInTab(api, tab.id, '/src/content/bot.js', 'fenrirBot', method, [adapter, ...args])) };
    } catch (error) {
      return { state: 'unreadable', error: error.message };
    }
  }

  return {
    // New marked blocks from the bot's replies.
    scan: () => call('scan'),
    // Put text in the chat box. The user presses send.
    draft: (text) => call('draft', text),
  };
}
