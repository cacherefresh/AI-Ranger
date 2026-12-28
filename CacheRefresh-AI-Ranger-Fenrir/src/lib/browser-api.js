// Browser API wrapper.
//
// Firefox exposes the extension API as `browser`; Chrome exposes it as
// `chrome`. Everything else in the extension imports `api` from here, so a
// later Chrome port starts with this file.

export const api = globalThis.browser ?? globalThis.chrome;

// Open the controller panel. It must be called straight from a user action,
// such as a click on the toolbar button. Firefox has a sidebar; a Chrome port
// would open its side panel here.
export function openPanel() {
  return api.sidebarAction.open();
}
