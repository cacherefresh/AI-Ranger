// The action loop: read the page, ask the model for one action, check it with
// the submit guard, run it or wait for the user, and repeat.
//
// Status is one of:
//   idle      no task
//   running   working
//   paused    the user pressed Pause; waits for Proceed
//   review    an action waits for Proceed
//   confirm   a submit-like action waits for Confirm to submit
//   question  the model asked the user something

import { describe } from './actions.js';

export class Loop {
  status = 'idle';
  task = null;
  reviewEachStep = false;
  pauseRequested = false;

  #deps;
  #waiting = null;
  #abort = null;

  // deps: nextAction(context, signal), page { snapshot(), perform(action, confirmed),
  // and optionally show(action) },
  // check(action, element, instruction), and optionally onChange, sleep,
  // maxSteps, settleMs.
  constructor(deps) {
    this.#deps = {
      maxSteps: 25,
      settleMs: 600,
      sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
      onChange() {},
      ...deps,
    };
  }

  // Returns a promise that settles when the task ends.
  start(instruction) {
    if (this.status !== 'idle') return undefined;
    this.task = { instruction, step: 0, history: [], pending: null, result: null };
    this.pauseRequested = false;
    this.#abort = new AbortController();
    this.#set('running');
    return this.#run().catch((error) =>
      this.#abort.signal.aborted ? this.#finish('stopped', 'Stopped by the user.') : this.#finish('error', error.message)
    );
  }

  pause() {
    if (this.status !== 'running') return;
    this.pauseRequested = true;
    this.#deps.onChange();
  }

  // `text` replaces what a waiting "type" action would type.
  proceed(text) {
    this.pauseRequested = false;
    this.#answer(['paused', 'review'], { text });
  }

  confirm() {
    this.#answer(['confirm'], 'go');
  }

  // Do not run the waiting action. The model is told and chooses again.
  skip() {
    this.pauseRequested = false;
    this.#answer(['paused', 'review', 'confirm'], 'skip');
  }

  answer(text) {
    this.#answer(['question'], text);
  }

  stop() {
    if (this.status === 'idle') return;
    this.#abort.abort();
    this.#waiting?.reject(this.#abort.signal.reason);
  }

  #set(status) {
    this.status = status;
    this.#deps.onChange();
  }

  #finish(outcome, summary) {
    this.task.pending = null;
    this.task.result = { outcome, summary };
    this.#set('idle');
    return this.task.result;
  }

  #answer(statuses, value) {
    if (this.#waiting && statuses.includes(this.status)) this.#waiting.resolve(value);
    else this.#deps.onChange();
  }

  // Hand control to the user until they click something.
  #wait(status, pending) {
    this.task.pending = pending;
    this.#set(status);
    return new Promise((resolve, reject) => {
      this.#waiting = { resolve, reject };
    }).finally(() => {
      this.#waiting = null;
      this.task.pending = null;
      this.#set('running');
    });
  }

  async #run() {
    const { nextAction, page, check, maxSteps, settleMs, sleep } = this.#deps;
    const { task } = this;
    const { signal } = this.#abort;
    let invalidReplies = 0;
    let repeats = 0;
    let lastStep = '';

    while (task.step < maxSteps) {
      if (this.pauseRequested) await this.#wait('paused', null);

      const snap = await page.snapshot();
      signal.throwIfAborted();
      task.step++;
      let about;
      const note = (text, result) => {
        task.history.push({ step: task.step, text, result, about });
        this.#deps.onChange();
      };

      let action;
      try {
        ({ about, ...action } = await nextAction({ instruction: task.instruction, snap, history: task.history }, signal));
      } catch (error) {
        if (!error.invalidAction || ++invalidReplies >= 3) throw error;
        note('(no action)', `the model's reply could not be used: ${error.message}`);
        continue;
      }
      signal.throwIfAborted();
      invalidReplies = 0;

      // Stop when the same action repeats and the page has not changed.
      const thisStep = JSON.stringify([action, snap.url, snap.elements]);
      repeats = thisStep === lastStep ? repeats + 1 : 1;
      lastStep = thisStep;
      if (repeats >= 3) return this.#finish('stuck', 'Stopped: the same step repeated without changing the page.');

      if (action.name === 'done') return this.#finish('done', action.summary);

      const element = action.element ? snap.elements.find((el) => el.id === action.element) : null;
      let text = describe(action, element);
      if (action.name === 'ask_user') {
        note(text, `the user answered: ${await this.#wait('question', { text })}`);
        continue;
      }
      if (action.element && !element) {
        note(text, 'failed: no element with that id is on the page');
        continue;
      }

      // The submit guard decides whether the action runs, waits, or is refused.
      const { verdict, reason } = check(action, element, task.instruction);
      if (verdict === 'refuse') {
        note(text, `refused: ${reason}`);
        continue;
      }
      const confirmed = verdict === 'confirm';
      const gate = confirmed ? 'confirm' : verdict === 'review' || this.reviewEachStep ? 'review' : this.pauseRequested ? 'paused' : null;
      if (action.element) await page.show?.(action);
      if (gate) {
        const choice = await this.#wait(gate, { text, reason, about, typing: action.name === 'type' ? action.text : undefined });
        if (choice === 'skip') {
          note(text, 'not done: the user skipped this step');
          continue;
        }
        if (action.name === 'type' && choice.text != null && choice.text !== action.text) {
          action.text = choice.text;
          text = `${describe(action, element)} (the user changed the text)`;
        }
      }

      let result = await page.perform(action, confirmed);
      signal.throwIfAborted();
      if (result.needsConfirm) {
        // The page tried to submit a form although the action did not look
        // like a submit. It was stopped. Run it again only if the user confirms.
        if ((await this.#wait('confirm', { text, reason: 'This step tried to submit a form.' })) === 'skip') {
          note(text, 'not done: the user skipped this step');
          continue;
        }
        result = await page.perform(action, true);
        signal.throwIfAborted();
      }
      note(text, result.error ? `failed: ${result.error}` : result.text != null ? `read: ${result.text}` : 'ok');
      await sleep(settleMs);
    }
    return this.#finish('limit', `Stopped: reached the limit of ${maxSteps} steps.`);
  }
}
