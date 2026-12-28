# AI-Ranger Plan

Status: plan stage. This document records the plan for AI-Ranger. Building starts only when the owner hands off the extension work.

## 1. Goal

The user talks to their chat assistant (for example Grok) on their phone. Meanwhile, on the laptop, AMD Lemonade Server (a local OpenAI-compatible endpoint) and the Fenrir Firefox extension drive the browser.

The laptop screen uses a 2x2 quadrant layout:

| Position | Contents |
| --- | --- |
| Top left | The same assistant output, in the same Firefox container. |
| Top right | The website being driven. |
| Bottom left | Lemonade, visible and monitorable. |
| Bottom right | Reserved for a future monitoring panel. It shows which pages are being run and which bot controls which page (usually just one), with a particle-beam effect from the list of bots to the page each one controls. |

## 2. Repository layout

- `README.md`, `AGENTS.md`, and `docs/` live at the repo root. The branch rules live in `docs/github-setup/branch-rules.json`.
- `CacheRefresh-AI-Ranger-Fenrir/` holds the Firefox extension (Fenrir).
- A Chrome extension is planned later and will get its own subfolder.

## 3. Roles

The repo is white-labeled and uses placeholder role names, so it works for anyone. When the user is signed into their assistant, it uses their own bots.

| Role | Responsibility |
| --- | --- |
| Main bot | Talks with the user, understands the request, and coordinates the work. |
| Lead engineer of division bot | Plans and directs work in its area. Lead engineer bots never drive a webpage. |
| Webrunner bot | Drives websites. Webrunner bots can only drive websites, and they never press submit. |

## 4. Safety

- The extension panel gives the user manual **pause**, **review**, **proceed**, and **confirm-to-submit** controls.
- The bot never presses submit. Any submit, purchase, send, or sign-in step requires the user's explicit click.
- Sign-ins are done by the user.
- No credential handling: the extension never reads, stores, or types passwords, codes, or tokens.
- No remote code: all extension code ships with the extension.
- Least-privilege permissions: request only the permissions the extension needs.
- The driven tab runs in its own Firefox Multi-Account Container, so its cookies and logins stay separate from the user's main browsing.

## 5. Architecture

- **Extension type:** Firefox WebExtension, Manifest V3, written with Chrome portability in mind (for example, keeping browser-specific APIs behind a small wrapper).
- **Controller:** a sidebar or controller tab reads the user's instructions and shows progress and the approval controls.
- **Local model:** the controller asks the local model, served by Lemonade, what to do next.
- **Content scripts:** read the page (DOM and accessibility tree) and perform click, type, scroll, and read actions on the driven tab.
- **Containers:** the driven tab runs in its own Multi-Account Container (`contextualIdentities` / `cookieStoreId`) for cookie isolation.
- **Windows:** the `windows` API lays out the quadrants side by side.
- **Storage:** the `storage` API keeps settings, such as the Lemonade endpoint and the chosen model.

### Action loop

1. Read the instruction from the controller.
2. Read the driven page: a compact view of interactive elements from the DOM and accessibility tree, each with a stable element id.
3. Send the instruction, the page view, and the recent action history to the local model.
4. The model replies with one action using a tool-calling schema, for example:
   - `click` (element id)
   - `type` (element id, text)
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
- Pressing Enter inside a form.
- Any action that would start a purchase, send a message, or sign in.

When the guard triggers, the panel shows the pending action for review, and only the user's confirm-to-submit click lets it happen.

## 6. Models

- American models only.
- Default: Google Gemma 3.
- Fallbacks: Meta Llama or Microsoft Phi.
- Never use Chinese models such as Qwen or DeepSeek, even if Lemonade lists them as defaults.

## 7. Target hardware

- AMD Ryzen AI laptop (Ryzen AI 9 HX 370 class, Radeon 890M, NPU).
- Windows 11.
- Ideally run under a dedicated local Windows user account.

## 8. Phases and milestones

| Phase | Milestone | Notes |
| --- | --- | --- |
| 0 | Plan and repo setup | This PR: branch rules, README, plan, agent conventions, Fenrir placeholder. |
| 1 | Extension skeleton | Manifest, sidebar, least-privilege permissions. |
| 2 | Container and window layout | Driven tab in its own container; 2x2 quadrant layout. |
| 3 | Page reading | DOM and accessibility-tree snapshot with element ids. |
| 4 | Lemonade connection and action loop | Local model calls, tool-calling schema, step limits. |
| 5 | Approval panel and submit guard | Pause, review, proceed, confirm-to-submit; submit guard. |
| 6 | Assistant output quadrant integration | Show the assistant output in the top-left quadrant. |
| 7 | Future monitoring panel | Bottom-right panel with bot-to-page mapping and particle-beam effect. |
| Later | Chrome port | Chrome extension in its own subfolder. |

Building starts only when the owner hands off the extension work.

## 9. Open questions

1. How does the phone assistant's output reach the laptop's top-left quadrant? For example, is the same chat logged in on the laptop in the same container?
2. Which Gemma 3 size fits the target laptop well?
3. What Lemonade port and configuration should the extension use by default?
4. Does Fenrir need a native helper, or can the extension do everything through WebExtension APIs?
5. Is Fenrir confirmed as a subfolder of AI-Ranger (assumed here, since no separate Fenrir repository exists)?
