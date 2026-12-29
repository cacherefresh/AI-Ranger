// Bot tab content script: finds marked instruction blocks in the bot's
// replies and puts drafts in the chat box. It is injected only into the bot
// tab the extension opened in its bot container. It knows no platform: the
// selectors come from the platform's adapter. It never presses send.

(() => {
  if (globalThis.fenrirBot) return;

  // A block that shows up in this time after the page or conversation opens
  // was already in the conversation, however slowly the page drew it.
  const SETTLE_MS = 10000;

  const known = new Set();
  let seenOnce = new Set();
  let lastPath = null;
  let openedAt = 0;

  function hash(text) {
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  // Whether the page shows this code block with the label "ranger".
  function labeled(pre) {
    const code = pre.querySelector('code') ?? pre;
    if (/\blang(uage)?-ranger\b/i.test(`${pre.className} ${code.className}`)) return true;
    for (let box = pre.parentElement, up = 0; box && up < 3; box = box.parentElement, up++) {
      if (box.querySelectorAll('pre').length > 1) return false;
      for (const el of box.querySelectorAll('*')) {
        if (el === pre) break;
        if (!el.children.length && el.textContent.trim().toLowerCase() === 'ranger') return true;
      }
    }
    return false;
  }

  // Every marked block on the page, in page order.
  function find(adapter) {
    const skip = ['form', '[contenteditable]', 'textarea', adapter.own].filter(Boolean).join(', ');
    const scopes = adapter.reply ? [...document.querySelectorAll(adapter.reply)] : [document.body];
    const found = [];
    const seen = new Set();
    for (const scope of scopes) {
      if (!scope || scope.closest(skip)) continue;
      for (const pre of scope.querySelectorAll('pre')) {
        if (seen.has(pre) || pre.closest(skip) || !labeled(pre)) continue;
        seen.add(pre);
        found.push((pre.querySelector('code') ?? pre).innerText.trim());
      }
      // Text markers are read only where the adapter can tell replies apart.
      if (adapter.reply && !seen.has(scope)) {
        seen.add(scope);
        for (const match of scope.innerText.matchAll(/\[\[RANGER\]\]([\s\S]*?)\[\[\/RANGER\]\]/g)) found.push(match[1].trim());
      }
    }
    return found.filter(Boolean);
  }

  // Blocks not reported before. `held` marks one that was already in the
  // conversation, which must wait for the user's click.
  function scan(adapter) {
    let found;
    try {
      found = find(adapter);
    } catch {
      return { error: 'A selector in the assistant settings is not valid.' };
    }
    const path = location.pathname;
    // Going from the start page into a new conversation is not a reload.
    if (lastPath === null || (path !== lastPath && lastPath !== adapter.homePath)) openedAt = Date.now();
    lastPath = path;
    const settling = Date.now() - openedAt < SETTLE_MS;

    const counts = new Map();
    const keys = found.map((text) => {
      const h = hash(text);
      counts.set(h, (counts.get(h) ?? 0) + 1);
      return `${h}.${counts.get(h)}`;
    });
    const lastKnown = keys.findLastIndex((key) => known.has(key));
    const blocks = [];
    const once = new Set();
    keys.forEach((key, i) => {
      if (known.has(key)) return;
      // A reply that is still being written changes between two looks.
      if (!settling && !seenOnce.has(key)) return void once.add(key);
      known.add(key);
      // A block above one already known was loaded by scrolling back.
      blocks.push({ key: `${path}#${key}`, text: found[i], held: settling || i < lastKnown });
    });
    seenOnce = once;
    return { blocks };
  }

  // Add text to the chat box, after anything already there. One line only,
  // so that nothing here can act like the Enter key.
  function draft(adapter, text) {
    let box;
    try {
      box = document.querySelector(adapter.input);
    } catch {
      return { error: 'A selector in the assistant settings is not valid.' };
    }
    if (!box) return { error: 'The chat box was not found on the page.' };
    const line = text.replace(/\s+/g, ' ').trim();
    box.focus();
    if ('value' in box) box.setSelectionRange(box.value.length, box.value.length);
    else getSelection().selectAllChildren(box), getSelection().collapseToEnd();
    const lead = (box.value ?? box.innerText).trim() ? ' ' : '';
    if (!document.execCommand('insertText', false, lead + line)) return { error: 'The chat box could not be filled in.' };
    return {};
  }

  globalThis.fenrirBot = { scan, draft };
})();
