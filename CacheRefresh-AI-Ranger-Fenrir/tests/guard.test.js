import test from 'node:test';
import assert from 'node:assert/strict';

import { checkAction, isSubmitLabel, SENSITIVE } from '../src/controller/guard.js';

const verdict = (action, element, instruction = '') => checkAction(action, element, instruction).verdict;
const button = (name, more = {}) => ({ id: 'e1', role: 'button', name, ...more });

test('ordinary clicks and typing run by themselves', () => {
  assert.equal(verdict({ name: 'click', element: 'e1' }, button('Next page')), 'allow');
  assert.equal(verdict({ name: 'click', element: 'e1' }, { role: 'link', name: 'About us' }), 'allow');
  assert.equal(verdict({ name: 'type', element: 'e1', text: 'hi' }, { role: 'textbox', name: 'Message' }), 'allow');
  for (const name of ['scroll', 'read', 'wait']) assert.equal(verdict({ name }, null), 'allow');
});

test('submit-like clicks wait for confirm', () => {
  const labels = ['Submit', 'Buy now', 'Purchase', 'Place order', 'Send message', 'Sign in', 'Sign-in', 'Log in', 'Login', 'Pay $20', 'PayPal', 'Checkout', 'Confirm', 'Subscribe', 'Apply', 'sign_up'];
  for (const label of labels) assert.equal(verdict({ name: 'click', element: 'e1' }, button(label)), 'confirm', label);
  assert.equal(verdict({ name: 'click', element: 'e1' }, { role: 'link', name: 'Proceed to checkout' }), 'confirm');
});

test('buttons that may send through a script wait for confirm, links with those words do not', () => {
  for (const label of ['Save draft', 'Save', 'Update profile', 'Upload', 'Create entry', 'Add entry', 'Remove', 'Search', 'Finish', 'Accept all', 'Approve']) {
    assert.equal(verdict({ name: 'click', element: 'e1' }, button(label)), 'confirm', label);
  }
  for (const label of ['Search tips', 'Add-ons', 'Saved items']) assert.equal(verdict({ name: 'click', element: 'e1' }, { role: 'link', name: label }), 'allow', label);
  for (const label of ['Show more', 'Savings', 'Additional details', 'Researcher']) assert.equal(verdict({ name: 'click', element: 'e1' }, button(label)), 'allow', label);
});

test('a button that submits a form waits for confirm whatever its label', () => {
  assert.equal(verdict({ name: 'click', element: 'e1' }, button('Go', { submits: true })), 'confirm');
  assert.equal(verdict({ name: 'click', element: 'e1' }, button('', { submits: true })), 'confirm');
});

test('labels that only look similar are not submit-like', () => {
  for (const label of ['Payment history help', 'Orders', 'Sender details', 'Postal code', 'Bookmarks', 'Applications']) {
    assert.equal(isSubmitLabel(label), false, label);
  }
});

test('pressing Enter always waits for confirm', () => {
  assert.equal(verdict({ name: 'press_enter', element: 'e1' }, { role: 'textbox', name: 'Search' }), 'confirm');
});

test('typing into a private field is refused', () => {
  assert.equal(verdict({ name: 'type', element: 'e1', text: 'x' }, { role: 'textbox', name: 'Password', sensitive: true }), 'refuse');
});

test('the private field rule matches passwords and codes, not ordinary fields', () => {
  const hints = ['password', 'current-password', 'new-password', 'one-time-code', 'userPassword', 'user_passwd', 'otp', 'Verification code', 'security-code', 'authCode', '2fa', 'cvv', 'cc-csc', 'api_key', 'Access token'];
  for (const hint of hints) assert.ok(SENSITIVE.test(hint), hint);
  for (const hint of ['text email email Email address', 'passport_number', 'search q Search', 'postal-code', 'compass', 'laptop model', 'text name first_name First name']) {
    assert.ok(!SENSITIVE.test(hint), hint);
  }
});

test('navigate runs by itself only for a site the instruction names', () => {
  const go = (url, instruction) => verdict({ name: 'navigate', url }, null, instruction);
  assert.equal(go('https://example.com/contact', 'Go to example.com/contact and fill in the form'), 'allow');
  assert.equal(go('https://www.example.com/', 'Open Example.com'), 'allow');
  assert.equal(go('https://evil.test/?q=secret', 'Go to example.com'), 'review');
});

test('navigate refuses anything that is not plain http or https', () => {
  const go = (url) => verdict({ name: 'navigate', url }, null, 'open example.com');
  for (const url of ['javascript:alert(1)', 'file:///etc/passwd', 'about:config', 'data:text/html,hi', 'not a url', 'https://user:pw@example.com/']) {
    assert.equal(go(url), 'refuse', url);
  }
});
