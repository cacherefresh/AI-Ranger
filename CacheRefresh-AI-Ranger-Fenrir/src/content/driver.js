// Driving tab content script: reads the page and performs single actions.
//
// It is injected only into the active tab of the summons window. It is a
// plain script, not a module, because that is what Firefox injects. Text on
// the page is returned as data. Nothing here treats it as an instruction.

(() => {
  if (globalThis.fenrirDriver) return;

  const INTERACTIVE =
    'a[href], button, input:not([type=hidden]), select, textarea, summary, [contenteditable=""], ' +
    '[contenteditable=true], [onclick], [role=button], [role=link], [role=checkbox], [role=radio], ' +
    '[role=tab], [role=menuitem], [role=option], [role=switch], [role=combobox], [role=textbox]';
  const MAX_ELEMENTS = 150;
  const MAX_TEXT = 1500;
  const GUARD_MS = 1000;

  // Element ids stay the same for as long as the element lives on the page.
  const ids = new WeakMap();
  const elements = new Map();
  let nextId = 1;

  function idOf(el) {
    if (!ids.has(el)) {
      ids.set(el, `e${nextId++}`);
      elements.set(ids.get(el), new WeakRef(el));
    }
    return ids.get(el);
  }

  // Submit guard, page side. A form submit that happens right after one of
  // the extension's own actions is stopped unless the user confirmed that
  // action. Submits the user makes by hand are never touched.
  let guardUntil = 0;
  let allowUntil = 0;
  let blocked = false;
  addEventListener(
    'submit',
    (event) => {
      const now = Date.now();
      if (now < allowUntil || now >= guardUntil) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      blocked = true;
    },
    true
  );

  // Fields the user filled in or changed by hand are left alone afterward.
  // `acting` is set while the extension itself changes the page.
  const byUser = new WeakSet();
  let acting = false;
  for (const type of ['input', 'change']) {
    addEventListener(type, (event) => event.isTrusted && !acting && byUser.add(event.target), true);
  }
  function act(change) {
    acting = true;
    try {
      return change();
    } finally {
      acting = false;
    }
  }

  function show(id) {
    const el = elements.get(id)?.deref();
    if (!el?.isConnected) return;
    el.scrollIntoView({ block: 'center' });
    // An animation leaves nothing behind in the page.
    const on = { outline: '4px solid #2fa32f', outlineOffset: '2px' };
    el.animate([on, { ...on, offset: 0.8 }, { outline: '4px solid transparent', outlineOffset: '2px' }], 2500);
  }

  const clean = (text, max = 80) => (text ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

  function nameOf(el) {
    const labelled = (el.getAttribute('aria-labelledby') ?? '')
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent ?? '')
      .join(' ');
    return clean(
      el.getAttribute('aria-label') ||
        labelled ||
        // A label wrapped around a list also contains the list's options.
        el.labels?.[0]?.textContent.replace(el.textContent, '') ||
        el.getAttribute('placeholder') ||
        el.getAttribute('alt') ||
        (el.matches('input[type=submit], input[type=button], input[type=reset]') && el.value) ||
        (!el.matches('input, select, textarea') && el.textContent) ||
        el.getAttribute('title') ||
        el.querySelector?.('img[alt]')?.alt
    );
  }

  const roleOf = (el) =>
    el.getAttribute('role') ||
    { A: 'link', BUTTON: 'button', SELECT: 'list', TEXTAREA: 'textbox', SUMMARY: 'button' }[el.tagName] ||
    (el.tagName === 'INPUT' ? { checkbox: 'checkbox', radio: 'radio', submit: 'button', button: 'button' }[el.type] ?? 'textbox' : 'element');

  const submits = (el) =>
    el.matches('input[type=submit], input[type=image]') || (el.tagName === 'BUTTON' && el.type === 'submit' && !!el.form);

  function describe(el, sensitive) {
    const item = { id: idOf(el), role: roleOf(el), name: nameOf(el) };
    const hints = [el.type, el.autocomplete, el.name, el.id, item.name].join(' ');
    if (el.matches('input, textarea, select') && sensitive.test(hints)) item.sensitive = true;
    else if (el.matches('input[type=checkbox], input[type=radio]')) item.checked = el.checked;
    else if (el.tagName === 'SELECT') {
      item.value = clean(el.selectedOptions[0]?.textContent);
      item.options = [...el.options].slice(0, 20).map((o) => clean(o.textContent, 40));
    } else if ('value' in el && !el.matches('button, input[type=submit], input[type=button]')) item.value = clean(el.value);
    if (byUser.has(el)) item.byUser = true;
    if (el.disabled) item.disabled = true;
    if (submits(el)) item.submits = true;
    if (el.tagName === 'A') item.href = el.href.slice(0, 200);
    return item;
  }

  // A compact view of the page: its interactive elements and some text.
  // `sensitivePattern` is the rule for fields whose content is never read.
  function snapshot(sensitivePattern) {
    const sensitive = new RegExp(sensitivePattern, 'i');
    const visible = [...document.querySelectorAll(INTERACTIVE)].filter((el) => el.checkVisibility());
    return {
      url: location.href,
      title: document.title,
      elements: visible.slice(0, MAX_ELEMENTS).map((el) => describe(el, sensitive)),
      more: Math.max(0, visible.length - MAX_ELEMENTS),
      text: clean(document.body?.innerText, MAX_TEXT),
      textCut: clean(document.body?.innerText, MAX_TEXT + 1).length > MAX_TEXT,
    };
  }

  function typeInto(el, text) {
    if (el.tagName === 'SELECT') {
      const wanted = text.trim().toLowerCase();
      const option = [...el.options].find((o) => [o.textContent.trim().toLowerCase(), o.value.toLowerCase()].includes(wanted));
      if (!option) return { error: 'the list has no such option' };
      el.value = option.value;
    } else {
      el.focus();
      if (el.select) el.select();
      else document.execCommand('selectAll');
      // insertText goes through the browser's own editing, so the page sees
      // the same events as real typing.
      const typed = text ? document.execCommand('insertText', false, text) : document.execCommand('delete');
      if (!typed && 'value' in el) el.value = text;
      else if (!typed) return { error: 'this element cannot be typed in' };
    }
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return {};
  }

  // Perform one action. `confirmed` is true only after the user clicked
  // confirm-to-submit for this exact action. `sensitivePattern` is the same
  // rule as in snapshot.
  async function perform(action, confirmed, sensitivePattern) {
    const el = action.element ? elements.get(action.element)?.deref() : null;
    if (action.element && !el?.isConnected) return { error: 'the element is no longer on the page' };

    if (action.name === 'read') return { text: clean(document.body.innerText, 4000) };
    if (action.name === 'scroll') {
      const page = innerHeight * 0.8 * (action.amount || 1);
      const top = { up: -page, down: page, top: -document.documentElement.scrollHeight, bottom: document.documentElement.scrollHeight };
      scrollBy({ top: top[action.direction] ?? page });
      return {};
    }
    if (el.disabled) return { error: 'the element is disabled' };

    if (action.name === 'type') {
      // Credentials are never typed, confirmed or not.
      if (describe(el, new RegExp(sensitivePattern, 'i')).sensitive || el.type === 'file') {
        return { error: 'refused: the extension never fills in passwords, codes, or files. The user does that.' };
      }
      if (el.matches('input[type=checkbox], input[type=radio]')) return { error: 'use click for this element' };
      return act(() => typeInto(el, action.text));
    }

    // click and press_enter can submit.
    if (!confirmed && (action.name === 'press_enter' || submits(el))) return { needsConfirm: true };
    blocked = false;
    if (confirmed) allowUntil = Date.now() + GUARD_MS;
    else guardUntil = Date.now() + GUARD_MS;

    el.scrollIntoView({ block: 'center' });
    if (action.name === 'click') act(() => el.click());
    else if (el.form) el.form.requestSubmit();
    else for (const type of ['keydown', 'keyup']) el.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', bubbles: true }));

    await new Promise((resolve) => setTimeout(resolve, 300));
    return blocked ? { needsConfirm: true } : {};
  }

  globalThis.fenrirDriver = { snapshot, perform, show };
})();
