// Activate: bring up the extension's two containers.
//
// The bot tab lives in the bot container and every driven tab lives in the
// summons container. Both containers belong to the extension and are never
// the same one. Nothing here keeps state: what is open is read back from
// Firefox each time, so it survives the background script being stopped.

export const BOT_CONTAINER = { name: 'AI-Ranger Bot', color: 'blue', icon: 'circle' };
export const SUMMONS_CONTAINER = { name: 'AI-Ranger Summons', color: 'green', icon: 'tree' };
export const SUMMONS_PAGE = '/src/summons/summons.html';
export const SITE_ACCESS = { origins: ['<all_urls>'] };

async function findContainer(api, spec) {
  const [found] = await api.contextualIdentities.query({ name: spec.name });
  return found;
}

// A container made by an earlier version keeps its old color and icon until
// they are set again here.
async function ensureContainer(api, spec) {
  const found = await findContainer(api, spec);
  if (!found) return api.contextualIdentities.create(spec);
  if (found.color === spec.color && found.icon === spec.icon) return found;
  return api.contextualIdentities.update(found.cookieStoreId, { color: spec.color, icon: spec.icon });
}

// The tabs in one of the extension's containers.
export async function findTabs(api, spec) {
  return tabsIn(api, await findContainer(api, spec));
}

async function tabsIn(api, container) {
  return container ? api.tabs.query({ cookieStoreId: container.cookieStoreId }) : [];
}

// Draw the glow on a page if its tab is in the summons container, and on no
// other tab. Call it whenever a tab starts or finishes loading. It adds a
// stylesheet only: no script runs in the page. Pages the extension may not
// touch, and every page when the user has not granted access to websites, are
// left without the glow.
export async function glowIfSummoned(api, tab) {
  const summons = await findContainer(api, SUMMONS_CONTAINER);
  if (!summons || tab.cookieStoreId !== summons.cookieStoreId) return false;
  try {
    await api.scripting.insertCSS({
      target: { tabId: tab.id },
      files: ['/src/summons/glow.css'],
      origin: 'USER',
    });
    return true;
  } catch {
    return false;
  }
}

// What is open right now.
export async function getStatus(api) {
  const [bot, summons] = await Promise.all([
    findContainer(api, BOT_CONTAINER),
    findContainer(api, SUMMONS_CONTAINER),
  ]);
  const [botTabs, drivingTabs] = await Promise.all([tabsIn(api, bot), tabsIn(api, summons)]);
  return { botTabOpen: botTabs.length > 0, drivingTabs: drivingTabs.length };
}

// Bring a container's window to the front, or open one if the container has
// no tab yet.
async function showWindow(api, spec, url) {
  const container = await ensureContainer(api, spec);
  const [tab] = await tabsIn(api, container);
  if (tab) {
    await api.tabs.update(tab.id, { active: true });
    await api.windows.update(tab.windowId, { focused: true });
  } else {
    await api.windows.create({ url, cookieStoreId: container.cookieStoreId });
  }
}

// Open whatever is missing and bring the rest to the front. The bot tab and
// the summons window each get a window of their own. The bot window comes
// last, so it ends up in front.
export async function activate(api, { botUrl }) {
  await showWindow(api, SUMMONS_CONTAINER, SUMMONS_PAGE);
  await showWindow(api, BOT_CONTAINER, botUrl);
}
