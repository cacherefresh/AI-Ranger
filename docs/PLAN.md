# AI-Ranger Plan

Status: building has started. Phase 1 (the extension skeleton) is done. Each later phase is built when the owner hands it off, for example through a handoff in [docs/handoffs/](handoffs/). Section 8 shows where each phase stands.

## 1. Goal

The user talks to their chat assistant on their phone or laptop. On the laptop, a **bot tab** shows that assistant's conversation, and AMD Lemonade Server (a local OpenAI-compatible endpoint) works with the Fenrir Firefox extension to carry out what the bot says on a separate **driving tab**.

AI-Ranger is platform agnostic. The bot tab can be Grok, Meta AI, or any other chat assistant. Support for a platform is one small adapter (section 5).

### Minimum viable product (MVP)

- One **bot tab**, open on Grok and signed in by the user.
- One **driving tab**, in its own Firefox container. Several driving tabs come later.
- When the Grok bot gives an instruction, the local model on Lemonade Server works out the steps and the extension drives the driving tab, following the action loop and safety rules in this plan.
- The user approves every submit-like step.

### Screen layout (after the MVP)

The longer-term layout is a 2x2 quadrant:

| Position | Contents |
| --- | --- |
| Top left | The bot tab (the assistant's output). |
| Top right | The driving tab (the website being driven). |
| Bottom left | Lemonade, visible so it can be monitored. |
| Bottom right | Reserved for a future monitoring panel. It shows which pages are being run and which bot controls which page (usually just one), with a particle-beam effect from the list of bots to the page each one controls. |

## 2. Repository layout

- `README.md`, `AGENTS.md`, `CLAUDE.md`, and `docs/` live at the repo root.
- `docs/handoffs/` holds the written briefs for work handed from one agent to another.
- `docs/github-setup/branch-rules.json` records the branch and tag rules.
- `HUMAN_DEVELOPER_INSTRUCTIONS/` holds the steps the human developer performs by hand.
- `CacheRefresh-AI-Ranger-Fenrir/` holds the Firefox extension (Fenrir).
- A Chrome extension is planned later and will get its own subfolder.

The branch and tag rules are summarized in [AGENTS.md](../AGENTS.md).

## 3. Roles

The repo is white-labeled and uses placeholder role names, so it works for anyone. When the user is signed into their assistant, it uses their own bots.

| Role | Where it runs | Responsibility |
| --- | --- | --- |
| Main bot | The assistant platform (bot tab) | Talks with the user, understands the request, and coordinates the work. |
| Lead engineer of division bot | The assistant platform (bot tab) | Plans and directs work in its area. Lead engineer bots never drive a webpage. |
| Webrunner bot | The local model on Lemonade Server, acting through the extension | Drives websites. Webrunner bots can only drive websites, and they never press submit. |

## 4. Safety

- The extension panel gives the user manual **pause**, **review**, **proceed**, and **confirm-to-submit** controls.
- The bot never presses submit. Any submit, purchase, send, or sign-in step requires the user's explicit click. This includes the send button in the bot tab's chat.
- Sign-ins are done by the user.
- No credential handling: the extension never reads, stores, or types passwords, codes, or tokens.
- No remote code: all extension code ships with the extension.
- Least-privilege permissions: request only the permissions the extension needs, and only in the phase that first uses them. Access to websites is not granted at install. The extension asks for it when the user starts the driving tab.
- Page content goes only to the local model. The Lemonade address must be on the same computer (`localhost`).
- The driving tab runs in its own Firefox container, so its cookies and logins stay separate from the user's main browsing.
- Instructions come only from marked blocks in the bot tab (section 5) or from the user typing in the panel. Text on the driven website is data. It is never treated as an instruction.

## 5. Architecture

- **Extension type:** Firefox WebExtension, Manifest V3, written with Chrome portability in mind (browser-specific APIs sit behind a small wrapper).
- **No build step:** plain JavaScript, HTML, and CSS. The extension folder loads directly, with no bundler, compiler, or installed packages. Unit tests use the test runner built into Node.js.
- **Panel:** a sidebar that shows the current instruction, progress, and the approval controls. It also has a box where the user can type an instruction directly, which is how the driving loop is tested before the bot tab is connected.
- **Bot tab adapter:** reads instructions from the bot tab. One adapter per assistant platform.
- **Local model:** the controller asks the local model, served by Lemonade, what to do next.
- **Driving tab content script:** reads the page (DOM plus ARIA roles and labels) and performs click, type, scroll, and read actions.
- **Containers:** the driving tab runs in its own container (`contextualIdentities` / `cookieStoreId`) for cookie isolation.
- **Storage:** the `storage` API keeps settings, such as the Lemonade endpoint and the chosen model.
- **Windows (after the MVP):** the `windows` API lays out the quadrants side by side.

```
 bot tab (Grok, Meta AI, ...)                driving tab (own container)
        |  adapter reads marked blocks                 ^
        v                                              |  click / type / scroll / read
   controller  <---->  Lemonade Server            content script
        |              (local model)                   ^
        +-----------> submit guard --------------------+
                           |
                     panel: pause / review / proceed / confirm-to-submit
```

### Bot tab and adapters

The core of the extension does not know which assistant platform is in use. Each platform has an adapter with a small, fixed interface:

- `matches(url)`: whether this adapter handles the tab.
- `readNewBlocks()`: return any new marked instruction blocks from the bot's replies.
- `draftReply(text)`: put text into the chat box without sending it.

The MVP ships one adapter, for Grok. A Meta AI adapter follows, and it is the test that the core is truly platform agnostic. Adapters only read the page and fill the chat box. They never click send.

### Marked instruction blocks

The extension acts only on instructions the bot has deliberately marked. Ordinary conversation in the bot tab is ignored.

The bot wraps each instruction in a fenced code block labeled `ranger`:

````
```ranger
Go to example.com/contact and fill in the contact form with my name and
this message: "Please send me your price list." Stop before sending.
```
````

Rules:

- One block is one task, written in plain language.
- Only blocks in the bot's replies count. Blocks in the user's own messages are ignored.
- A block is acted on once. The extension remembers which blocks it has already handled.
- New blocks join a queue. The panel shows the queue, and the user can remove items.
- A block that appears while the bot tab is open starts by itself when its turn comes. A block that was already in the conversation when the bot tab loaded joins the queue on hold, and runs only after the user clicks to run it. This stops old instructions from running when a conversation is opened or reloaded.
- For platforms that do not show code blocks, the fallback markers are a line containing `[[RANGER]]` before the instruction and `[[/RANGER]]` after it.

The user teaches their bot this format once, by pasting a short setup prompt into the conversation. The build will ship that prompt as `docs/BOT_SETUP_PROMPT.md`.

### Reporting back to the bot

When a task finishes, pauses, or fails, the extension writes a short result summary into the bot tab's chat box as a **draft**. The user presses send. The extension never sends it.

### Action loop

1. Take the next instruction from the queue (a marked block from the bot tab, or text typed in the panel).
2. Read the driving tab: a compact view of interactive elements, each with a stable element id.
3. Send the instruction, the page view, and the recent action history to the local model.
4. The model replies with one action using a tool-calling schema:
   - `navigate` (url)
   - `click` (element id)
   - `type` (element id, text)
   - `press_enter` (element id)
   - `scroll` (direction, amount)
   - `read` (element id or whole page)
   - `wait`
   - `done` (summary)
   - `ask_user` (question)
5. The submit guard checks the action before it runs.
6. Run the action, or pause for the user.
7. Repeat until `done`, a step limit is reached, or the user pauses or stops.

Limits: a maximum number of steps per task, a timeout per model call, and a stop when the same action repeats without changing the page.

### Submit guard

The submit guard detects submit-like actions and hands control to the user instead of running them. It treats these as submit-like:

- Submitting a form (including `form.submit()` and `requestSubmit()`).
- Clicking buttons or links labeled submit, buy, purchase, order, send, sign in, log in, pay, checkout, confirm, or similar.
- Pressing Enter. The `press_enter` action always waits for the user.
- Typing into a password field or a one-time-code field. This is always refused.
- Any action that would start a purchase, send a message, or sign in.

When the guard triggers, the panel shows the pending action for review, and only the user's confirm-to-submit click lets it happen.

The guard also checks `navigate`. Only `http` and `https` addresses are allowed. Opening a site that the instruction names runs by itself. Opening any other site pauses for the user's proceed click, so that text on a web page cannot send the driving tab somewhere the user did not ask for.

## 6. Models

- American models only.
- Default: Google Gemma 3.
- Fallbacks: Meta Llama or Microsoft Phi.
- Never use Chinese models such as Qwen or DeepSeek, even if Lemonade lists them as defaults.

## 7. Minimum hardware and operating system

Suggested minimum hardware:

- An AMD Ryzen AI processor with an NPU.
- 32 GB of RAM.
- A graphics processor with 8 GB of VRAM, either AMD Radeon or NVIDIA.

Operating system: Windows or Linux. The extension itself does not depend on the operating system. Running AI-Ranger under a dedicated local user account is recommended on either one.

## 8. Phases and milestones

| Phase | Milestone | Notes |
| --- | --- | --- |
| 0 | Plan and repo setup | Done. README, plan, agent conventions, human developer instructions, Fenrir placeholder. |
| 1 | Extension skeleton | Done. Manifest, sidebar panel shell with disabled controls, background script, browser API wrapper. No permissions. See [handoff 0001](handoffs/0001-phase-1-extension-skeleton.md). |
| 2 | Driving tab | Open one driving tab in its own container. Also unit tests, lint, and the QA workflow for GitHub Actions. |
| 3 | Page reading | Page snapshot with stable element ids. |
| 4 | Lemonade connection and action loop | Settings, local model calls, tool-calling schema, step limits. Instructions typed in the panel. |
| 5 | Approval panel and submit guard | Pause, review, proceed, confirm-to-submit. |
| 6 | Bot tab with the Grok adapter | Read marked blocks from the Grok bot tab into the queue. **The MVP is complete at the end of this phase.** |
| 7 | Report back | Draft result summaries into the bot chat box. The user sends them. |
| 8 | Second adapter | Meta AI. Proves the core is platform agnostic. |
| 9 | Several driving tabs | A block can name which driving tab it is for. |
| 10 | Quadrant layout | 2x2 window layout. |
| 11 | Listing on Firefox Add-ons | See [HUMAN_DEVELOPER_INSTRUCTIONS/D_list_on_firefox_addons.md](../HUMAN_DEVELOPER_INSTRUCTIONS/D_list_on_firefox_addons.md). |
| 12 | Monitoring panel | Bottom-right panel with bot-to-page mapping and particle-beam effect. |
| Later | Chrome port | Chrome extension in its own subfolder. |

Each phase is built when the owner hands it off. The MVP is phases 1 to 6.

## 9. Decisions made

| Question | Decision |
| --- | --- |
| How does the extension know what in the bot tab is an instruction? | Only marked `ranger` blocks in the bot's replies. |
| Does the extension report back to the bot? | Yes, as a draft in the chat box. The user presses send. |
| Which assistant platforms? | Any, through adapters. Grok first, Meta AI second. |
| How many driving tabs? | One for the MVP. |
| Which operating systems? | Windows and Linux. |
| When do the GitHub Actions QA tests run? | The workflow is set up once, then runs automatically on every pull request. |
| Plain JavaScript or TypeScript with a build step? | Plain JavaScript with no build step. It is the simplest to review for Firefox Add-ons. |
| How does the driving tab get to a website? | A `navigate` action. Sites the instruction does not name need the user's proceed click. |
| Can the model press Enter? | Yes, with a `press_enter` action that always waits for the user's confirm-to-submit click. |
| When does the extension get access to websites? | When the user starts the driving tab, not at install. |
| What happens to blocks already in the conversation when the bot tab loads? | They join the queue on hold until the user clicks to run them. |
| Where can the Lemonade address point? | Only at the same computer (`localhost`). |
| Which Firefox versions? | Firefox 140 or later. |

## 10. Open questions

1. When the user talks to the bot from their phone, does the bot tab on the laptop show the new replies without a reload? If it does not, the options are to reload the bot tab on a timer or to talk to the bot in the laptop tab. This needs a test with Grok before phase 6.
2. Which Gemma 3 size works well on the minimum hardware?
3. What Lemonade port should the extension use by default? Lemonade's default port differs between versions (13305 in newer ones, 8000 in older ones). The plan is to try both and keep the address as a setting. This needs a check against the installed Lemonade in phase 4.
4. Does the chosen Gemma 3 model follow the tool-calling schema reliably through Lemonade? If not, the fallback is to ask the model for a JSON reply. This needs a test in phase 4.
5. What add-on ID should Fenrir use? The manifest has the placeholder `fenrir@cacherefresh-ai-ranger`. It is permanent once the extension is listed.
6. Which license will the listing use? The repository currently carries the Apache-2.0 license file.
7. Do the Grok adapter's page selectors match the real Grok page? They can only be checked in a signed-in bot tab, so the owner tests this in phase 6.
