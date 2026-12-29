// The bot tab script, run against a stand-in page with text markers.

import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';

let now = 0;
let replies = [];
Date.now = () => now;
globalThis.location = { pathname: '/' };
globalThis.NodeFilter = { SHOW_TEXT: 4 };
globalThis.document = {
  querySelectorAll: () => replies.map((text) => ({ closest: () => null, querySelectorAll: () => [], innerText: `[[RANGER]]${text}[[/RANGER]]` })),
  createTreeWalker: () => ({ nextNode: () => null }),
};
await import('../src/content/bot.js');

const adapter = { reply: '.reply', homePath: '/' };
const scan = () => globalThis.fenrirBot.scan(adapter).blocks.map(({ text, held }) => [text, held]);
const keys = () => globalThis.fenrirBot.scan(adapter).blocks.map(({ key }) => key);

let chat = 0;
beforeEach(() => {
  // Each test starts in a chat of its own, after the settling time.
  replies = [];
  location.pathname = `/c/${++chat}`;
  scan();
  now += 20000;
});

test('a new instruction is reported once it stops changing, and starts by itself', () => {
  replies = ['Open exam'];
  assert.deepEqual(scan(), []);
  replies = ['Open example.com'];
  assert.deepEqual(scan(), []);
  assert.deepEqual(scan(), [['Open example.com', false]]);
});

test('a panel opened later still gets the instruction, on hold and with the same key', () => {
  replies = ['Open example.com'];
  scan();
  const [first] = keys();
  assert.deepEqual(scan(), [['Open example.com', true]]);
  assert.deepEqual(keys(), [first]);
});

test('the key stays the same when the start page becomes a conversation', () => {
  location.pathname = '/';
  scan();
  now += 20000;
  replies = ['Open example.com'];
  scan();
  const [first] = keys();
  location.pathname = '/c/new';
  assert.deepEqual(keys(), [first]);
});

test('the same instruction in another chat is a new instruction', () => {
  replies = ['Open example.com'];
  scan();
  const [first] = keys();
  replies = [];
  location.pathname = '/';
  scan();
  location.pathname = '/c/other';
  now += 20000;
  replies = ['Open example.com'];
  scan();
  const { blocks } = globalThis.fenrirBot.scan(adapter);
  assert.equal(blocks[0].held, false);
  assert.notEqual(blocks[0].key, first);
});
