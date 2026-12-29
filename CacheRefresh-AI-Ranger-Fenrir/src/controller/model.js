// Calls to the local model on Lemonade Server (OpenAI-compatible).

import { buildMessages, parseAction, replyFormat } from './actions.js';

// Lemonade's default port differs between versions.
export const ENDPOINTS = ['http://localhost:13305/api/v1', 'http://localhost:8000/api/v1'];
// memoryShare is the part of the computer's memory a model may take.
// ctxSize is how much text the model can hold at once: more needs more memory.
export const DEFAULTS = { endpoint: ENDPOINTS[0], model: '', memoryShare: 0.25, ctxSize: 16384 };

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
  const models = ((await response.json()).data ?? []).map(({ id, size }) => ({ id, size }));
  return models.filter(({ id }) => isAllowedModel(id)).sort((a, b) => /gemma/i.test(b.id) - /gemma/i.test(a.id));
}

const get = async (endpoint, path, fetch) => (await fetch(`${checkEndpoint(endpoint)}${path}`, { signal: AbortSignal.timeout(5000) })).json();

// How much memory the computer has, in GB, as Lemonade reports it.
export async function systemMemory(endpoint, fetch = globalThis.fetch) {
  return parseFloat((await get(endpoint, '/system-info', fetch))['Physical Memory']) || null;
}

// The largest model whose file fits in the share of memory it may take. A
// larger model chooses better steps, and a smaller one answers faster.
export function recommend(models, memoryGb, memoryShare) {
  const fits = models.filter(({ size }) => !memoryGb || size <= memoryGb * memoryShare);
  return (fits.length ? fits : models).toSorted((a, b) => (fits.length ? b.size - a.size : a.size - b.size))[0]?.id ?? '';
}

// Have Lemonade load the model with the chosen context size, unless it is
// loaded that way already. Without this, Lemonade loads it with its own
// default, which can take far more memory.
export async function ensureLoaded({ endpoint, model, ctxSize }, fetch = globalThis.fetch) {
  const { all_models_loaded: loaded = [] } = await get(endpoint, '/health', fetch);
  if (loaded.some((m) => m.model_name === model && m.recipe_options?.ctx_size === ctxSize)) return;
  await fetch(`${checkEndpoint(endpoint)}/load`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ model_name: model, ctx_size: ctxSize }),
  });
}

// Ask the model for the next action, as a JSON reply. Tool calling is not used:
// Gemma 3 accepts tools through Lemonade but answers in plain text.
export async function askModel({ endpoint, model, instruction, snap, history, signal, fetch = globalThis.fetch, timeoutMs = 120000 }) {
  if (!isAllowedModel(model)) throw new Error('Choose a Gemma, Llama, or Phi model in the settings first.');
  const response = await fetch(`${checkEndpoint(endpoint)}/chat/completions`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    signal: AbortSignal.any([signal, AbortSignal.timeout(timeoutMs)]),
    body: JSON.stringify({
      model,
      temperature: 0,
      messages: buildMessages({ instruction, snap, history }),
      response_format: replyFormat(snap, history),
      // One step is a short reply. Models that can think first, such as
      // Gemma 4, take three times as long that way and choose no better.
      max_tokens: 400,
      chat_template_kwargs: { enable_thinking: false },
    }),
  });
  if (!response.ok) throw new Error(`Lemonade answered with an error (${response.status}).`);
  return parseAction((await response.json()).choices?.[0]?.message ?? {});
}
