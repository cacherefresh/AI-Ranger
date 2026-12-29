import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const repo = new URL('../../', import.meta.url);
const guide = readFileSync(new URL('docs/HOW_TO_USE_LATEST.md', repo), 'utf8');
const { version } = JSON.parse(readFileSync(new URL('CacheRefresh-AI-Ranger-Fenrir/manifest.json', repo), 'utf8'));

// When the version in manifest.json changes, read the guide again, bring it
// up to date, and change the version it names.
test('the how-to-use guide names the same version as the manifest', () => {
  const named = /^This guide describes version \*\*(\d+\.\d+\.\d+)\*\*\.$/m.exec(guide)?.[1];
  assert.equal(named, version);
});

// The guide is copied to docs/versions/ and attached to releases, so a link to
// another file in the repo would break in the copy.
test('the how-to-use guide links only to websites', () => {
  const links = [...guide.matchAll(/\]\(([^)]+)\)/g)].map((match) => match[1]);
  assert.deepEqual(links.filter((link) => !/^https?:\/\//.test(link)), []);
});

test('docs/versions holds only major-release copies of the guide', () => {
  const files = readdirSync(new URL('docs/versions/', repo)).filter((name) => name !== 'README.md');
  for (const name of files) assert.match(name, /^HOW_TO_USE_v[1-9]\d*\.0\.0\.md$/);
});
