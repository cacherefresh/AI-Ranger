// Browser API wrapper.
//
// Firefox exposes the extension API as `browser`; Chrome exposes it as
// `chrome`. Everything else in the extension imports `api` from here, so a
// later Chrome port starts with this file.

export const api = globalThis.browser ?? globalThis.chrome;

// Open the controller panel. It must be called straight from a user action,
// such as a click on the toolbar button. Firefox has a sidebar; a Chrome port
// would open its side panel here.
// Run one function of a content script in a tab. `file` defines the object
// `globalThis[global]`. Firefox reports an error from the page in the result
// and does not reject, so it is thrown here.
export async function runInTab(api, tabId, file, global, method, args) {
  const run = async (injection) => {
    const [{ result, error }] = await api.scripting.executeScript({ target: { tabId }, ...injection });
    if (error) throw new Error(error.message ?? String(error));
    return result;
  };
  await run({ files: [file] });
  return run({ func: (g, name, list) => globalThis[g][name](...list), args: [global, method, args] });
}

export function openPanel() {
  return api.sidebarAction.open();
}
