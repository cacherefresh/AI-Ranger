import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const manifest = JSON.parse(readFileSync(new URL('manifest.json', root), 'utf8'));

test('the version has the form #.#.#', () => {
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
});

// Firefox treats a different id as a different extension, so it must never
// change once the extension is listed.
test('the add-on id is the agreed one', () => {
  assert.equal(manifest.browser_specific_settings.gecko.id, 'ai-ranger-summon-fenrir@cacherefresh.com');
});

// Adding a permission is a deliberate decision. Change this list in the same
// commit, and say why in the plan or the handoff.
test('the manifest asks only for the agreed permissions', () => {
  assert.deepEqual(manifest.permissions, ['contextualIdentities', 'cookies', 'scripting', 'storage']);
  assert.deepEqual(manifest.optional_host_permissions, ['<all_urls>']);
  assert.equal(manifest.host_permissions, undefined);
  assert.equal(manifest.content_scripts, undefined);
  assert.equal(manifest.web_accessible_resources, undefined);
});

test('every file the manifest names exists', () => {
  const files = [
    ...manifest.background.scripts,
    manifest.sidebar_action.default_panel,
    ...Object.values(manifest.action.default_icon),
    ...Object.values(manifest.sidebar_action.default_icon),
    ...Object.values(manifest.icons),
  ];
  for (const file of files) assert.ok(existsSync(new URL(file, root)), file);
});
