// The queue of instructions waiting for a driving tab.
//
// An item is { key, instruction, tab, state, source }.
//   state   queued   starts by itself when its driving tab is free
//           held     waits for the user's click
//           running
//   source  bot or panel
//   key     identifies a block from the bot tab, so it runs only once

export const MAX_TABS = 4;

// A block can name its driving tab on the first line: "tab: 2".
export function parseBlock(text) {
  const match = /^\s*tab\s*:?\s*(\d+)[ \t]*\n([\s\S]+)$/i.exec(text);
  const tab = match ? Number(match[1]) : null;
  return { tab: tab >= 1 && tab <= MAX_TABS ? tab : null, instruction: (match ? match[2] : text).trim() };
}

// Add blocks read from the bot tab. Blocks already handled or already in the
// queue are left out. Returns the items added.
export function addBlocks(queue, blocks, handled) {
  const added = [];
  for (const { key, text, held } of blocks) {
    if (handled.has(key) || queue.some((item) => item.key === key)) continue;
    const { tab, instruction } = parseBlock(text);
    if (!instruction) continue;
    const item = { key, instruction, tab: tab ?? 1, state: held ? 'held' : 'queued', source: 'bot' };
    queue.push(item);
    added.push(item);
  }
  return added;
}

// The next item that can start on a driving tab.
export const nextFor = (queue, tab) => queue.find((item) => item.state === 'queued' && item.tab === tab);
