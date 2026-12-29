// Test form server: practice pages for trying AI-Ranger on this computer.
// It needs nothing but Node, and it listens on this computer only.
//
//   node server.mjs              then open http://localhost:8765/
//   PORT=9000 node server.mjs    to use another port

import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';

const PORT = Number(process.env.PORT) || 8765;
const folder = new URL('./pages/', import.meta.url);
// Every file in pages/, read once at the start. The address is the file name.
const files = Object.fromEntries(readdirSync(folder).map((name) => [name, readFileSync(new URL(name, folder), 'utf8')]));

// Everything the forms sent, oldest first. It is kept only while the server runs.
const received = [];

// Where a form goes after it is sent. Any other form goes to /received.
const NEXT = { 'apply-1': '/apply-2', 'apply-2': '/apply-3', 'sign-in': '/members' };

// Fields whose value is never kept, only whether something was typed.
const PRIVATE = /password|code/i;

const BOOKS = [
  ['The Kitchen Garden Year', 'Mara Whitfield', 2019],
  ['Garden Birds of the North', 'Teo Lindqvist', 2008],
  ['A Short History of Bread', 'Ines Calder', 2015],
  ['Woodworking by Hand', 'Sam Okafor', 2021],
  ['The Night Garden', 'Priya Raman', 2012],
  ['Bread and Roses: A Cookbook', 'Ines Calder', 2020],
  ['Sketching Trees', 'Mara Whitfield', 2017],
  ['Small Boats, Big Water', 'Jonas Hale', 2003],
];

const safe = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// A page from pages/, inside the shared layout. {{name}} places are filled in.
function page(name, values = {}) {
  const body = files[`${name}.html`].replace(/\{\{(\w+)\}\}/g, (_, key) => values[key] ?? '');
  if (body.startsWith('<!DOCTYPE')) return body;
  const title = /<h1>(.*?)<\/h1>/.exec(body)?.[1] ?? 'Test forms';
  return files['_layout.html'].replace('{{title}}', title).replace('{{body}}', () => body);
}

async function fieldsOf(req) {
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 100000) throw new Error('That is too much to send.');
  }
  const fields = {};
  for (const [key, value] of new URLSearchParams(text)) {
    const shown = PRIVATE.test(key) ? (value ? 'filled in (the value is not kept)' : 'left empty') : value;
    fields[key] = key in fields ? `${fields[key]}, ${shown}` : shown;
  }
  return fields;
}

function searchResults(query) {
  if (!query) return '';
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const found = BOOKS.filter(([title, author]) => words.every((word) => `${title} ${author}`.toLowerCase().includes(word)));
  const list = found.map(([title, author, year]) => `<li><b>${safe(title)}</b>, by ${safe(author)}, ${year}</li>`).join('');
  return `<h2>Results for "${safe(query)}"</h2>` + (found.length ? `<ol id="results">${list}</ol>` : '<p id="results">No books found.</p>');
}

function receivedList() {
  if (!received.length) return '<p>Nothing has been sent yet.</p>';
  return [...received]
    .reverse()
    .map(({ form, time, fields }) => {
      const rows = Object.entries(fields).map(([key, value]) => `<dt>${safe(key)}</dt><dd>${safe(value) || '<i>empty</i>'}</dd>`);
      return `<article><h2>${safe(form)}, at ${time}</h2><dl>${rows.join('') || '<dt>(no fields)</dt>'}</dl></article>`;
    })
    .join('');
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const name = url.pathname.slice(1) || 'index';
  const reply = (status, body, headers) => res.writeHead(status, { 'content-type': 'text/html; charset=utf-8', ...headers }).end(body);
  const go = (to, headers) => reply(303, '', { location: to, ...headers });
  try {
    if (req.method === 'POST') {
      if (name === 'clear') return (received.length = 0), go('/received');
      const form = name.replace(/^send\//, '');
      received.push({ form, time: new Date().toLocaleTimeString(), fields: await fieldsOf(req) });
      console.log(`received: ${form}`);
      // Any name and password sign in. Nothing is checked.
      if (form === 'sign-in') return go(NEXT[form], { 'set-cookie': 'member=yes; Path=/; HttpOnly; SameSite=Lax' });
      return go(NEXT[form] ?? '/received');
    }
    if (name === 'style.css') return reply(200, files[name], { 'content-type': 'text/css' });
    if (name === 'received.json') return reply(200, JSON.stringify(received, null, 2), { 'content-type': 'application/json' });
    if (name === 'received') return reply(200, page(name, { list: receivedList() }));
    if (name === 'search') return reply(200, page(name, { query: safe(url.searchParams.get('q') ?? ''), results: searchResults(url.searchParams.get('q')) }));
    if (name === 'sign-out') return go('/', { 'set-cookie': 'member=; Path=/; Max-Age=0' });
    if (name === 'members' && !/\bmember=yes\b/.test(req.headers.cookie ?? '')) return go('/sign-in');
    if (!name.startsWith('_') && files[`${name}.html`]) return reply(200, page(name));
    reply(404, page('index').replace('<h1>', '<p class="note">That page does not exist.</p><h1>'));
  } catch (error) {
    reply(400, safe(error.message));
  }
}).on('error', (error) => {
  console.error(error.code === 'EADDRINUSE' ? `Port ${PORT} is already in use. The server may already be running: open http://localhost:${PORT}/` : error.message);
  process.exit(1);
}).listen(PORT, '127.0.0.1', () => console.log(`Test forms: http://localhost:${PORT}/   (Ctrl+C stops it)`));
