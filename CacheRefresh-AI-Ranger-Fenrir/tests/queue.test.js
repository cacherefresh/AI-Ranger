import test from 'node:test';
import assert from 'node:assert/strict';

import { addBlocks, nextFor, parseBlock } from '../src/controller/queue.js';
import { inPlace, quadrants } from '../src/controller/layout.js';
import { onPlatform, platformOf, PLATFORMS } from '../src/adapters/platforms.js';

test('a block can name its driving tab on the first line', () => {
  assert.deepEqual(parseBlock('Go to example.com'), { tab: null, instruction: 'Go to example.com' });
  assert.deepEqual(parseBlock('tab: 2\nGo to example.com\nand read it'), { tab: 2, instruction: 'Go to example.com\nand read it' });
  assert.deepEqual(parseBlock('Tab 3\nRead the page'), { tab: 3, instruction: 'Read the page' });
  assert.equal(parseBlock('tab: 99\nRead the page').tab, null, 'a tab number out of range is ignored');
  assert.equal(parseBlock('tab: 2').instruction, 'tab: 2', 'a header alone is not a header');
});

test('blocks from the bot join the queue once, and old ones are held', () => {
  const queue = [];
  const handled = new Set(['/c/1#done.1']);
  const blocks = [
    { key: '/c/1#done.1', text: 'Already ran', held: false },
    { key: '/c/1#old.1', text: 'Was there at load', held: true },
    { key: '/c/1#new.1', text: 'tab: 2\nJust arrived', held: false },
  ];
  assert.equal(addBlocks(queue, blocks, handled).length, 2);
  assert.equal(addBlocks(queue, blocks, handled).length, 0, 'reading the same blocks again adds nothing');
  assert.deepEqual(queue.map(({ instruction, tab, state, source }) => [instruction, tab, state, source]), [
    ['Was there at load', 1, 'held', 'bot'],
    ['Just arrived', 2, 'queued', 'bot'],
  ]);
  assert.equal(nextFor(queue, 1), undefined, 'a held block does not start by itself');
  assert.equal(nextFor(queue, 2).instruction, 'Just arrived');
});

test('the four windows tile the screen', () => {
  assert.deepEqual(quadrants({ left: 0, top: 30, width: 1921, height: 1050 }), {
    bot: { left: 0, top: 30, width: 960, height: 525 },
    summons: { left: 960, top: 30, width: 961, height: 525 },
    lemonade: { left: 0, top: 555, width: 960, height: 525 },
    panel: { left: 960, top: 555, width: 961, height: 525 },
  });
});

test('a desktop that does not place windows is noticed', () => {
  const wanted = quadrants({ left: 0, top: 30, width: 1920, height: 1050 });
  assert.ok(inPlace(wanted, { bot: { left: 0, top: 58 }, panel: { left: 960, top: 560 } }), 'window frames make small differences');
  assert.ok(!inPlace(wanted, { bot: { left: 0, top: 0 }, panel: { left: 0, top: 0 } }));
});

test('the bot tab counts only on the chosen assistant site', () => {
  const grok = platformOf({ platform: 'grok' });
  assert.equal(grok, PLATFORMS[0]);
  assert.ok(onPlatform(grok, 'https://grok.com/c/abc'));
  for (const url of ['https://grok.com.evil.test/', 'https://example.com/?grok.com', undefined]) assert.ok(!onPlatform(grok, url), String(url));

  const custom = { homeUrl: 'https://chat.example.test/app', input: '#box', reply: '.reply' };
  assert.equal(platformOf({ platform: 'custom', custom }).reply, '.reply');
  assert.equal(platformOf({ platform: 'custom', custom: { homeUrl: 'javascript:alert(1)' } }), PLATFORMS[0], 'a custom address must be a web address');
  assert.equal(platformOf({}), PLATFORMS[0]);
});
