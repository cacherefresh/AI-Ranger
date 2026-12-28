// Browser API wrapper.
//
// Firefox exposes the extension API as `browser`; Chrome exposes it as
// `chrome`. Everything else in the extension reads the API from
// `fenrirBrowserApi.api`, so a later Chrome port only has to change this file.
//
// This is a plain script, not a module, so the same file can be listed in the
// manifest's background scripts and loaded by the sidebar with a script tag.

'use strict';

(function (root) {
  const api = typeof root.browser !== 'undefined' ? root.browser : root.chrome;

  root.fenrirBrowserApi = Object.freeze({
    api,

    // Name, version, and so on, read from manifest.json.
    getManifest() {
      return api.runtime.getManifest();
    },
  });
})(globalThis);
