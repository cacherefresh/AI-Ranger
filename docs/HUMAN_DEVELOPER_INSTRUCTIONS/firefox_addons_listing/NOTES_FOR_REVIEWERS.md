# Notes for reviewers

Fenrir carries out instructions on a website, one step at a time, with a language model that runs on the user's own computer. The user approves each step that submits. It is plain JavaScript with no build step, no minified code, no libraries, and no remote code. Source: https://github.com/cacherefresh/AI-Ranger

**No account is needed to test it.** The assistant tab opens grok.com, which can be left signed out. Instructions can be typed in the panel instead.

## Test it

1. Install AMD Lemonade Server (free, Windows or Linux): https://lemonade-server.ai
2. Download a model: `lemonade-server pull Gemma-3-4b-it-GGUF` (about 3.5 GB). This small model makes mistakes. With 64 GB of memory, `Gemma-4-26B-A4B-it-GGUF` (about 18 GB) works much better.
3. Get the practice forms: clone the repository, open `test-form-server/`, and run `node server.mjs`. They are at http://localhost:8765/ and send nothing anywhere.
4. Click the toolbar button and allow access to websites. Two windows open.
5. In the panel, type this under **Instructions** and click **Start**: `Go to localhost:8765/sign-up and fill in the form. Full name: Ada Lovelace. Email: ada@example.com. Topic: Cooking. Then click Send sign-up.`
6. The task stops at **Waiting for Confirm to submit**. Nothing is sent until that button is clicked. http://localhost:8765/received lists what was sent.

Without Lemonade, the panel, the containers, the help page, and the glow can still be checked. Tasks cannot run.

## Data

- `websiteContent` and `browsingActivity` are declared because the address and text of the page being worked on go to Lemonade, which is outside the browser. `checkEndpoint` in `src/controller/model.js` accepts only `localhost`, `127.0.0.1`, and `[::1]`.
- The extension makes no other network requests. The developer receives nothing.
- In the assistant tab, `src/content/bot.js` reads instructions the assistant marked, and drafts results in the chat box. It never presses send.

## Permissions

- `<all_urls>` is optional and is requested on the user's click, because the user chooses which websites to work on. Scripts run only in the tabs of the extension's own two containers.
- `contextualIdentities` and `cookies` create those containers and open tabs in them. No cookie is read.
- `scripting` reads and fills in the page, and adds the glow. `storage` keeps settings.

## Safety

- `src/controller/guard.js` decides which steps wait for the user, and `src/content/driver.js` also blocks real form submits that were not confirmed.
- Fields for passwords, codes, and files are never filled in.
- Page text is given to the model marked as untrusted data, and instructions are taken only from the panel or the assistant tab.
