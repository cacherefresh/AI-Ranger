import test from 'node:test';
import assert from 'node:assert/strict';

import { Loop } from '../src/controller/loop.js';
import { checkAction } from '../src/controller/guard.js';

const elements = [
  { id: 'e1', role: 'textbox', name: 'Name' },
  { id: 'e2', role: 'button', name: 'Send', submits: true },
  { id: 'e3', role: 'textbox', name: 'Password', sensitive: true },
  { id: 'e4', role: 'button', name: 'Show more' },
];

// A loop wired to a scripted model and a recording page.
function setup(script, { perform, ...options } = {}) {
  const performed = [];
  const seen = [];
  let pageVersion = 0;
  const loop = new Loop({
    nextAction: async (context) => {
      seen.push(context);
      const next = script.shift() ?? { name: 'done', summary: 'out of script' };
      if (next instanceof Error) throw next;
      return next;
    },
    page: {
      snapshot: async () => ({ url: 'https://example.com/', title: 'Example', elements, text: `version ${pageVersion}` }),
      perform: async (action, confirmed) => {
        performed.push({ ...action, confirmed });
        pageVersion++;
        return perform ? perform(action, confirmed) : {};
      },
    },
    check: checkAction,
    sleep: async () => {},
    ...options,
  });
  // Resolves the next time the loop hands control to the user.
  const waitingFor = (status) =>
    new Promise((resolve) => {
      const timer = setInterval(() => loop.status === status && (clearInterval(timer), resolve()), 1);
    });
  return { loop, performed, seen, waitingFor };
}

const invalid = () => Object.assign(new Error('not an action'), { invalidAction: true });

test('runs actions until done', async () => {
  const { loop, performed } = setup([
    { name: 'type', element: 'e1', text: 'Ada' },
    { name: 'click', element: 'e4' },
    { name: 'done', summary: 'Filled in the name.' },
  ]);
  const result = await loop.start('Fill in the name');
  assert.deepEqual(result, { outcome: 'done', summary: 'Filled in the name.' });
  assert.deepEqual(performed.map((a) => a.name), ['type', 'click']);
  assert.equal(loop.status, 'idle');
  assert.deepEqual(loop.task.history.map((h) => h.result), ['ok', 'ok']);
});

test('a submit click does not run until the user confirms', async () => {
  const { loop, performed, waitingFor } = setup([{ name: 'click', element: 'e2' }, { name: 'done', summary: 'Sent.' }]);
  const finished = loop.start('Send the form');
  await waitingFor('confirm');
  assert.equal(performed.length, 0);
  assert.equal(loop.task.pending.text, 'click button "Send"');

  loop.proceed(); // Proceed is not enough for a submit.
  assert.equal(loop.status, 'confirm');
  assert.equal(performed.length, 0);

  loop.confirm();
  await finished;
  assert.deepEqual(performed, [{ name: 'click', element: 'e2', confirmed: true }]);
});

test('skipping a submit tells the model and does not run it', async () => {
  const { loop, performed, seen, waitingFor } = setup([{ name: 'click', element: 'e2' }, { name: 'done', summary: 'Left unsent.' }]);
  const finished = loop.start('Send the form');
  await waitingFor('confirm');
  loop.skip();
  await finished;
  assert.equal(performed.length, 0);
  assert.match(seen[1].history[0].result, /the user skipped this step/);
});

test('a form submit the guard did not foresee is caught by the page and needs confirm', async () => {
  const { loop, performed, waitingFor } = setup([{ name: 'click', element: 'e4' }, { name: 'done', summary: 'ok' }], {
    perform: (action, confirmed) => (confirmed ? {} : { needsConfirm: true }),
  });
  const finished = loop.start('Show more');
  await waitingFor('confirm');
  assert.deepEqual(performed.map((a) => a.confirmed), [false]);
  loop.confirm();
  await finished;
  assert.deepEqual(performed.map((a) => a.confirmed), [false, true]);
});

test('typing into a private field is refused and never reaches the page', async () => {
  const { loop, performed, seen } = setup([{ name: 'type', element: 'e3', text: 'hunter2' }, { name: 'done', summary: 'Could not sign in.' }]);
  await loop.start('Sign in');
  assert.equal(performed.length, 0);
  assert.match(seen[1].history[0].result, /^refused/);
});

test('pause stops before the next action and proceed continues', async () => {
  const { loop, performed, waitingFor } = setup([{ name: 'click', element: 'e4' }, { name: 'done', summary: 'ok' }]);
  const finished = loop.start('Show more');
  loop.pause();
  await waitingFor('paused');
  assert.equal(performed.length, 0);
  loop.proceed();
  await finished;
  assert.equal(performed.length, 1);
});

test('review makes every action wait for proceed', async () => {
  const { loop, performed, waitingFor } = setup([{ name: 'type', element: 'e1', text: 'Ada' }, { name: 'click', element: 'e4' }, { name: 'done', summary: 'ok' }]);
  loop.reviewEachStep = true;
  const finished = loop.start('Fill in');
  await waitingFor('review');
  assert.equal(performed.length, 0);
  loop.proceed();
  await waitingFor('review');
  assert.equal(performed.length, 1);
  loop.proceed();
  await finished;
  assert.equal(performed.length, 2);
});

test('the user can change the text of a waiting type step', async () => {
  const script = [{ name: 'type', element: 'e1', text: 'Ada', about: 'The name is empty.' }, { name: 'done', summary: 'ok' }];
  const { loop, performed, seen, waitingFor } = setup(script);
  loop.reviewEachStep = true;
  const finished = loop.start('Fill in');
  await waitingFor('review');
  assert.equal(loop.task.pending.typing, 'Ada');
  assert.equal(loop.task.pending.about, 'The name is empty.');
  loop.proceed('Ada Lovelace');
  await finished;
  assert.deepEqual(performed, [{ name: 'type', element: 'e1', text: 'Ada Lovelace', confirmed: false }]);
  assert.match(seen[1].history[0].text, /"Ada Lovelace".*the user changed the text/);
});

test('a field the user filled in by hand is never typed into', () => {
  assert.equal(checkAction({ name: 'type', element: 'e1', text: 'x' }, { role: 'textbox', name: 'Name', byUser: true }, '').verdict, 'refuse');
});

test('opening a site the instruction does not name waits for proceed', async () => {
  const { loop, performed, waitingFor } = setup([{ name: 'navigate', url: 'https://other.test/' }, { name: 'done', summary: 'ok' }]);
  const finished = loop.start('Open example.com');
  await waitingFor('review');
  assert.equal(performed.length, 0);
  loop.skip();
  await finished;
  assert.equal(performed.length, 0);
});

test('a question goes to the user and the answer goes back to the model', async () => {
  const { loop, seen, waitingFor } = setup([{ name: 'ask_user', question: 'Which name?' }, { name: 'done', summary: 'ok' }]);
  const finished = loop.start('Fill in the name');
  await waitingFor('question');
  loop.answer('Ada');
  await finished;
  assert.match(seen[1].history[0].result, /the user answered: Ada/);
});

test('stop ends the task while it waits', async () => {
  const { loop, performed, waitingFor } = setup([{ name: 'click', element: 'e2' }]);
  const finished = loop.start('Send');
  await waitingFor('confirm');
  loop.stop();
  assert.equal((await finished).outcome, 'stopped');
  assert.equal(performed.length, 0);
  assert.equal(loop.status, 'idle');
});

test('the same action on an unchanged page stops the task', async () => {
  const repeat = { name: 'type', element: 'e3', text: 'x' }; // refused each time, so the page never changes
  const { loop } = setup([repeat, repeat, repeat, repeat]);
  assert.equal((await loop.start('Sign in')).outcome, 'stuck');
});

test('the step limit stops the task', async () => {
  const script = Array.from({ length: 10 }, (_, i) => ({ name: 'type', element: 'e1', text: `${i}` }));
  const { loop, performed } = setup(script, { maxSteps: 4 });
  assert.equal((await loop.start('Type forever')).outcome, 'limit');
  assert.equal(performed.length, 4);
});

test('an unusable reply is retried, and three in a row end the task', async () => {
  const recovered = setup([invalid(), { name: 'done', summary: 'ok' }]);
  assert.equal((await recovered.loop.start('Go')).outcome, 'done');

  const failed = setup([invalid(), invalid(), invalid()]);
  assert.equal((await failed.loop.start('Go')).outcome, 'error');
});

test('a model error ends the task with the message', async () => {
  const { loop } = setup([new Error('Lemonade answered with an error (500).')]);
  assert.deepEqual(await loop.start('Go'), { outcome: 'error', summary: 'Lemonade answered with an error (500).' });
});

test('an element id that is not on the page is reported back, not performed', async () => {
  const { loop, performed, seen } = setup([{ name: 'click', element: 'e99' }, { name: 'done', summary: 'ok' }]);
  await loop.start('Go');
  assert.equal(performed.length, 0);
  assert.match(seen[1].history[0].result, /no element with that id/);
});
