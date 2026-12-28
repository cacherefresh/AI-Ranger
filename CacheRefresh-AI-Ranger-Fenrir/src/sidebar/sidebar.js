// Sidebar (controller panel shell). Phase 1 skeleton.
//
// The panel is static. The instruction area and every control are disabled in
// sidebar.html and nothing here enables them, listens to them, or sends
// anything anywhere. This script only shows the extension version.

'use strict';

(function () {
  const { getManifest } = globalThis.fenrirBrowserApi;
  const manifest = getManifest();

  document.getElementById('version').textContent = `Version ${manifest.version}`;
})();
