// Bot tab content script: finds marked instruction blocks in the bot's
// replies and puts drafts in the chat box. It is injected only into the bot
// tab the extension opened in its bot container. It knows no platform: the
// selectors come from the platform's adapter. It never presses send.

(() => {
  if (globalThis.fenrirBot) return;

  // A block that shows up in this time after the page or conversation opens
  // was already in the conversation, however slowly the page drew it.
  const SETTLE_MS = 10000;

  const known = new Map(); // block in this conversation -> the key it was reported with
  let seenOnce = new Set();
  let lastPath = null;
  let openedAt = 0;

  function hash(text) {
    let h = 5381;
    for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }

  // Fonts that code is shown in.
  const MONO = /mono|courier|consolas|menlo/i;

  // The code block under a "ranger" label: the first code after the label, in
  // the smallest box that holds both. The box must hold little else, so the
  // word "ranger" in ordinary text is not taken for a label. Pages build code
  // blocks in many ways, and some show only a preview without a <pre>.
  function blockAfter(label) {
    for (let box = label.parentElement, up = 0; box && up < 6; box = box.parentElement, up++) {
      const code = [...box.querySelectorAll('*')].find(
        (el) =>
          label.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING &&
          !el.closest('button') &&
          (el.matches('pre, code') || MONO.test(getComputedStyle(el).fontFamily)) &&
          el.innerText.trim(),
      );
      if (code) return box.innerText.length <= code.innerText.length + 80 ? code : null;
    }
    return null;
  }

  // Every marked block on the page, in page order: code blocks labeled
  // "ranger", by a class such as language-ranger or by the word above them.
  function find(adapter) {
    const skip = ['form', '[contenteditable]:not([contenteditable="false"])', 'textarea', adapter.own].filter(Boolean).join(', ');
    const scopes = adapter.reply ? [...document.querySelectorAll(adapter.reply)] : [document.body];
    const blocks = [];
    const markers = [];
    for (const scope of scopes) {
      if (!scope || scope.closest(skip)) continue;
      for (const el of scope.querySelectorAll('pre, code')) {
        if (/\blang(uage)?-ranger\b/i.test(el.className)) blocks.push(el.closest('pre') ?? el);
      }
      const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.textContent.trim().toLowerCase() !== 'ranger' || node.parentElement.closest(`pre, p, li, ${skip}`)) continue;
        const block = blockAfter(node);
        if (block && !block.closest(skip)) blocks.push(block);
      }
      // Text markers are read only where the adapter can tell replies apart.
      if (adapter.reply) {
        for (const match of scope.innerText.matchAll(/\[\[RANGER\]\]([\s\S]*?)\[\[\/RANGER\]\]/g)) markers.push(match[1].trim());
      }
    }
    // One block found two ways counts once.
    const unique = [...new Set(blocks)].filter((el, i, all) => !all.some((other) => other !== el && other.contains(el)));
    unique.sort((x, y) => (x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    return [...unique.map((el) => el.innerText.trim()), ...markers].filter(Boolean);
  }

  // The blocks in the conversation. `held` marks one that was there already or
  // was reported before, which must wait for the user's click. The panel leaves
  // out the ones it has. A panel that was opened later gets them on hold.
  function scan(adapter) {
    let found;
    try {
      found = find(adapter);
    } catch {
      return { error: 'A selector in the assistant settings is not valid.' };
    }
    const path = location.pathname;
    // Going from the start page into a new conversation is not a reload.
    if (lastPath === null || (path !== lastPath && lastPath !== adapter.homePath)) {
      openedAt = Date.now();
      known.clear();
    }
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
      const reported = known.has(key);
      // A reply that is still being written changes between two looks.
      if (!reported && !settling && !seenOnce.has(key)) return void once.add(key);
      if (!reported) known.set(key, `${path}#${key}`);
      // A block above one already known was loaded by scrolling back.
      blocks.push({ key: known.get(key), text: found[i], held: reported || settling || i < lastKnown });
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
