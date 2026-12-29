// The 2x2 screen layout: bot window top left, summons window top right,
// Lemonade bottom left, and the control panel bottom right.

import { BOT_CONTAINER, SUMMONS_CONTAINER, findTabs } from '../background/activate.js';

export const PANEL_WINDOW = '/src/sidebar/sidebar.html?window=1';

// `area` is the usable screen: { left, top, width, height }.
export function quadrants({ left, top, width, height }) {
  const w = Math.floor(width / 2);
  const h = Math.floor(height / 2);
  return {
    bot: { left, top, width: w, height: h },
    summons: { left: left + w, top, width: width - w, height: h },
    lemonade: { left, top: top + h, width: w, height: height - h },
    panel: { left: left + w, top: top + h, width: width - w, height: height - h },
  };
}

// Whether windows are roughly where the layout wants them. Window frames make
// small differences.
export const inPlace = (wanted, actual) =>
  Object.entries(actual).every(([name, w]) => !w || (Math.abs(w.left - wanted[name].left) < 100 && Math.abs(w.top - wanted[name].top) < 100));

// A window the extension opened earlier, or a new one.
async function ownWindow(api, name, create) {
  const { [name]: id } = await api.storage.session.get(name);
  try {
    return (await api.windows.get(id)).id;
  } catch {
    const created = await api.windows.create(create);
    await api.storage.session.set({ [name]: created.id });
    return created.id;
  }
}

// Move the four windows into place. Windows that are not open yet are opened,
// except the bot and summons windows, which only Activate opens. Returns
// whether the windows really are where they were put: some desktops, such as
// GNOME on Wayland, let a program choose the size of a window but not its place.
export async function arrange(api, area, lemonadeUrl) {
  const [[bot], [summons]] = await Promise.all([findTabs(api, BOT_CONTAINER), findTabs(api, SUMMONS_CONTAINER)]);
  const ids = {
    bot: bot?.windowId,
    summons: summons?.windowId,
    lemonade: await ownWindow(api, 'lemonadeWindow', { url: lemonadeUrl }),
    panel: await ownWindow(api, 'panelWindow', { url: PANEL_WINDOW, type: 'popup' }),
  };
  for (const [name, rect] of Object.entries(quadrants(area))) {
    if (ids[name] != null) await api.windows.update(ids[name], { state: 'normal', ...rect });
  }
  await api.windows.update(ids.panel, { focused: true });
  await new Promise((resolve) => setTimeout(resolve, 500));
  return inPlace(quadrants(area), {
    bot: ids.bot && (await api.windows.get(ids.bot)),
    panel: await api.windows.get(ids.panel),
  });
}
