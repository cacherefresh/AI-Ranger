// Calls to the local model on Lemonade Server (OpenAI-compatible).

import { TOOLS, buildMessages, parseAction } from './actions.js';

// Lemonade's default port differs between versions.
export const ENDPOINTS = ['http://localhost:13305/api/v1', 'http://localhost:8000/api/v1'];
export const DEFAULTS = { endpoint: ENDPOINTS[0], model: '' };

// American models only: Gemma, Llama, or Phi. A model that is also named
// after a blocked family, such as a distillation, is blocked.
export const isAllowedModel = (id) =>
  /(^|[^a-z])(gemma|llama|phi)([^a-z]|$)/i.test(id) && !/qwen|deepseek/i.test(id);

// Page content goes only to this computer. Returns the address without a
// trailing slash, or throws.
export function checkEndpoint(endpoint) {
  let url;
  try {
    url = new URL(endpoint);
  } catch {
    throw new Error('The Lemonade address is not a valid address.');
  }
  if (!['http:', 'https:'].includes(url.protocol) || !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) {
    throw new Error('The Lemonade address must be on this computer (localhost).');
  }
  return url.href.replace(/\/+$/, '');
}

// The models Lemonade has that the extension is allowed to use.
export async function listModels(endpoint, fetch = globalThis.fetch) {
  const response = await fetch(`${checkEndpoint(endpoint)}/models`, { signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error(`Lemonade answered with an error (${response.status}).`);
  const ids = ((await response.json()).data ?? []).map((model) => model.id);
  return ids.filter(isAllowedModel).sort((a, b) => /gemma/i.test(b) - /gemma/i.test(a));
}

// Not every model supports tool calling. After the first refusal, ask for a
// JSON reply instead.
let toolsWork = true;

// Ask the model for the next action.
export async function askModel({ endpoint, model, instruction, snap, history, signal, fetch = globalThis.fetch, timeoutMs = 120000 }) {
  if (!isAllowedModel(model)) throw new Error('Choose a Gemma, Llama, or Phi model in the settings first.');
  const url = `${checkEndpoint(endpoint)}/chat/completions`;
  const post = (useTools) =>
    fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      signal: AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]),
      body: JSON.stringify({
        model,
        temperature: 0,
        messages: buildMessages({ instruction, snap, history, json: !useTools }),
        ...(useTools && { tools: TOOLS }),
      }),
    });

  let response = await post(toolsWork);
  if (!response.ok && toolsWork) {
    toolsWork = false;
    response = await post(false);
  }
  if (!response.ok) throw new Error(`Lemonade answered with an error (${response.status}).`);
  return parseAction((await response.json()).choices?.[0]?.message ?? {});
}
