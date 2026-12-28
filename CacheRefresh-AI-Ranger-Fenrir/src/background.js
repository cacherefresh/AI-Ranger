// Background script. Phase 1 skeleton: minimal setup and logging only.
//
// It opens no tabs or windows, reads no pages, and makes no network requests.
// It does not depend on running as an event page, so a Chrome port can load it
// from a service worker.

'use strict';

(function () {
  const { getManifest } = globalThis.fenrirBrowserApi;
  const manifest = getManifest();

  console.log(
    `${manifest.name} background started (phase 1 skeleton), version ${manifest.version}`
  );
})();
