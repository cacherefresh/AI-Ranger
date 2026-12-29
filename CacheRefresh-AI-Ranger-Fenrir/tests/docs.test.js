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

const read = (path) => readFileSync(new URL(path, repo), 'utf8');
const SETUP = 'docs/HUMAN_USER_INSTRUCTIONS/HUMAN_SETUP_INSTRUCTIONS/';
const setup = readdirSync(new URL(SETUP, repo)).map((name) => read(SETUP + name)).join('\n');
const help = read('CacheRefresh-AI-Ranger-Fenrir/src/help/help.html');
const panel = read('CacheRefresh-AI-Ranger-Fenrir/src/sidebar/sidebar.html');

// The help page is a short version of the setup files and the guide.
test('the help page gives the same Lemonade commands as the setup files', () => {
  const commands = (text) => [...new Set(text.match(/lemonade-server (?:status|pull \S+?|list --downloaded)(?=[<`\s])/g))].sort();
  assert.equal(commands(setup).length, 4);
  assert.deepEqual(commands(help), commands(setup));
});

test('the help page and the guide explain every task button in the panel', () => {
  const buttons = [...panel.matchAll(/<button id="(?!send-answer|check-model|ask-bot|draft-bot)[^>]*>([^<]+)</g)].map((match) => match[1]);
  assert.equal(buttons.length, 10);
  for (const name of buttons) {
    assert.ok(help.includes(`<dt>${name}</dt>`), `help page: ${name}`);
    assert.ok(guide.includes(`| **${name}** |`), `guide: ${name}`);
  }
});

test('the help page carries the bot setup prompt word for word', () => {
  const prompt = /```text\n([\s\S]+?)\n```/.exec(read('docs/HUMAN_USER_INSTRUCTIONS/HUMAN_SETUP_INSTRUCTIONS/3_connect_your_bot.md'))[1];
  const shown = /<pre id="bot-prompt">([\s\S]+?)<\/pre>/.exec(help)[1];
  assert.equal(shown, prompt);
  assert.ok(!/```\s*ranger/.test(prompt), 'the prompt itself must not contain a block that could run');
});
