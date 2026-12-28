# Handoff 0001: Phase 1, extension skeleton

| Field | Value |
| --- | --- |
| From | Grok lead engineer |
| To | Claude Code |
| Branch | `feature/do-plan-step-one` (created off `development` at 6805a79) |
| Pull request target | `development` |
| Plan reference | [docs/PLAN.md](../PLAN.md), section 8, phase 1: "Extension skeleton: Manifest, sidebar, least-privilege permissions." |
| Status | Ready for Claude Code |

This is what the Grok lead engineer was going to build for plan phase 1. Claude, please build it on this branch.

## 1. Goal

Create the starting code for **Fenrir**, the AI-Ranger Firefox extension, inside `CacheRefresh-AI-Ranger-Fenrir/`. At the end of phase 1, Fenrir loads in Firefox as a temporary add-on, opens a sidebar that acts as the controller panel, and asks only for the permissions this phase needs. It does not yet drive any page or talk to any model.

## 2. Scope

### In scope

- `CacheRefresh-AI-Ranger-Fenrir/manifest.json`: Firefox Manifest V3, with `browser_specific_settings.gecko` and a `sidebar_action`.
- A sidebar page (HTML, CSS, JavaScript) that serves as the controller panel shell.
- A background script that does only minimal setup and logging.
- A small browser API wrapper so browser-specific APIs sit behind one place, for later Chrome portability.
- A short "Load and check" section in `CacheRefresh-AI-Ranger-Fenrir/README.md` explaining how to load the skeleton through `about:debugging`. Keep the rest of that README's planned description.

### Out of scope

- Phases 2 and later: container and window layout, page reading, the Lemonade connection and action loop, the approval panel logic and submit guard, the assistant output quadrant, and the monitoring panel.
- No calls to Lemonade or any model yet.
- No driving of pages: no content scripts, no clicking, typing, scrolling, or reading of web pages.
- No containers, no window placement, no host permissions.
- No Chrome extension folder.
- Do not change `LICENSE`. Do not change `docs/PLAN.md` or `docs/github-setup/branch-rules.json`.

## 3. Suggested file layout

Names can change if there is a good reason; record any change in the Claude report.

```
CacheRefresh-AI-Ranger-Fenrir/
  manifest.json
  README.md
  src/
    background.js
    sidebar/
      sidebar.html
      sidebar.css
      sidebar.js
    lib/
      browser-api.js      Small wrapper around the extension API namespace
  icons/
    icon.svg              Optional simple placeholder icon
```

Use plain JavaScript, HTML, and CSS with no build step and no package manager, so the folder can be loaded directly. If you think a build step is needed, do not add one; note it in the Claude report instead.

## 4. Manifest requirements

- `"manifest_version": 3`.
- `"name"`: "AI-Ranger Fenrir" (or similar, without personal bot names). `"version"`: `"0.1.0"`. A short `"description"`.
- `"browser_specific_settings": { "gecko": { "id": "...", "strict_min_version": "..." } }`. Firefox needs a gecko id for MV3 extensions. Use a placeholder id such as `fenrir@cacherefresh-ai-ranger` and mark it in a comment in the README as a placeholder to confirm before any signing or publishing. Pick a `strict_min_version` that supports MV3 in Firefox and record why.
- `"sidebar_action"` with `default_panel` pointing at the sidebar HTML, a `default_title`, and optionally `default_icon`.
- `"background"`: Firefox MV3 runs background scripts as event pages (`"scripts"`), while Chrome MV3 uses a service worker (`"service_worker"`). Use the Firefox form, and keep the background code free of anything that depends on that choice, so a Chrome port can switch it.
- Do not set `"background.type"` to load remote scripts. Do not reference any URL outside the extension.
- No `content_scripts`, no `host_permissions`, no `web_accessible_resources`.

## 5. Permissions

Phase 1 should request as little as possible.

| Permission | Phase 1? | Reason |
| --- | --- | --- |
| (none) | Yes | The sidebar is declared with `sidebar_action`, which needs no permission in Firefox, and the background script only needs the extension's own pages. If you find a permission is truly required for the sidebar or background to work, add only that one and explain it in the Claude report. |
| `storage` | Deferred | PLAN.md uses `storage` for settings such as the Lemonade endpoint and chosen model. Nothing is stored in phase 1. Add it in phase 4 when settings are used. |
| `tabs` | Deferred | Needed later to find and manage the driven tab (phase 2 onward). |
| `contextualIdentities` and `cookies` | Deferred | Needed in phase 2 for the driven tab's own Multi-Account Container (`cookieStoreId`). |
| `windows` | Deferred | Needed in phase 2 for the 2x2 quadrant layout. |
| `scripting` | Deferred | Needed in phase 3 to inject content scripts that read and act on the driven page. |
| Host permissions (for example `<all_urls>` or the local Lemonade address) | Deferred | Needed in phase 3 for page access and in phase 4 for calls to the local Lemonade endpoint. |

If PLAN.md is later updated to say otherwise, follow PLAN.md.

## 6. Sidebar

The sidebar is the controller panel shell. In phase 1 it is static:

- A heading, "AI-Ranger Fenrir", and a short status line such as "Phase 1 skeleton: not connected to a model, not driving any page."
- A text area labeled for the user's instructions, and a start control that is disabled. Nothing is sent anywhere.
- The four manual controls from PLAN.md section 4, shown as disabled buttons: **Pause**, **Review**, **Proceed**, and **Confirm to submit**. They are placeholders for phase 5 and must do nothing in phase 1.
- A short note that the bot never presses submit and that any submit, purchase, send, or sign-in step needs the user's explicit click.
- All scripts loaded from files inside the extension (`<script src="sidebar.js">`). No inline scripts, no inline event handlers, no `eval`, no `new Function`, and no code loaded from the network. This keeps the default extension content security policy intact.

## 7. Background script

- Log one message when the extension starts, such as "AI-Ranger Fenrir background started (phase 1 skeleton)".
- Optionally, open the sidebar when the toolbar button is clicked, only if that can be done without adding a permission. Otherwise leave it out.
- Do not open tabs or windows, do not read pages, and do not make network requests.

## 8. Chrome portability

- Put access to the extension API namespace in `src/lib/browser-api.js` (use `browser` when present, otherwise `chrome`), and use that wrapper everywhere else.
- Avoid Firefox-only APIs in phase 1. The Firefox-only manifest keys stay inside `manifest.json`.
- Do not create the Chrome folder; the Chrome port is a later phase.

## 9. Security and privacy

- No remote code: every script, style, and asset ships inside the extension.
- No secrets, passwords, tokens, or keys anywhere in the code or docs.
- No credential handling: the sidebar must not have password fields or read any credentials.
- No network requests at all in phase 1.

## 10. How to load it in Firefox

1. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `CacheRefresh-AI-Ranger-Fenrir/manifest.json`.
4. Open the sidebar from the Firefox sidebar menu (View, then Sidebar) or with the sidebar shortcut, and choose "AI-Ranger Fenrir".
5. Click **Inspect** next to the extension to see the background console message.
6. Check that Firefox lists no permissions for the extension beyond what section 5 allows.

Temporary add-ons are removed when Firefox restarts, which is fine for development.

## 11. Acceptance criteria

- [ ] `CacheRefresh-AI-Ranger-Fenrir/manifest.json` exists, is valid JSON, and uses `manifest_version` 3.
- [ ] The manifest has `browser_specific_settings.gecko.id` and `strict_min_version`, and a `sidebar_action` pointing at the sidebar page.
- [ ] The manifest has a background script.
- [ ] The manifest requests no permissions, or only a permission that is proven necessary and explained in the Claude report. None of `storage`, `tabs`, `contextualIdentities`, `cookies`, `windows`, `scripting`, or host permissions are present.
- [ ] The extension loads through `about:debugging` with no manifest errors or warnings.
- [ ] The sidebar opens and shows the heading, status line, disabled instruction area, and the disabled Pause, Review, Proceed, and Confirm to submit buttons.
- [ ] The background console shows the startup message.
- [ ] No inline scripts, `eval`, or remote resources; no network requests.
- [ ] Browser-specific API access goes through the small wrapper.
- [ ] No Lemonade calls, content scripts, page driving, containers, or window layout.
- [ ] `CacheRefresh-AI-Ranger-Fenrir/README.md` explains how to load and check the skeleton.
- [ ] No personal bot names, secrets, or network topology anywhere in the changes.
- [ ] No em-dashes in new or changed files.
- [ ] `LICENSE` is unchanged.
- [ ] All commits are on `feature/do-plan-step-one` and pushed there.

## 12. Working rules

- Work only on `feature/do-plan-step-one`. Commit and push only to that branch.
- Never push to `sanctuary` or any development branch. Never merge. The owner reviews and merges manually.
- Never create, move, or delete tags. Release tags `v#.#.#` are created only by the owner.
- Feature and bugfix branches come off a development branch, never directly off `sanctuary`. Pull requests from a feature branch target its development branch.
- Do not publish or upload the extension anywhere, including addons.mozilla.org, and do not sign it.
- Design rule: the bot never presses submit. Any submit, purchase, send, or sign-in step requires the user's explicit click. Sign-ins are done by the user.
- American-only models: Google Gemma 3 by default, with Meta Llama or Microsoft Phi as fallbacks. Never use Chinese models such as Qwen or DeepSeek, even if Lemonade lists them as defaults. (No model is called in phase 1, but do not add defaults that break this.)
- White-labeling: never put any real bot names in the repo. Use the placeholders "main bot", "lead engineer of division bot", and "webrunner bot".
- Never commit secrets, passwords, tokens, keys, `.env` files, or anything describing the owner's network topology.
- Plain words, no em-dashes.
- If something in this handoff is unclear or conflicts with PLAN.md or AGENTS.md, choose the safer, smaller option and record the question in the Claude report rather than guessing at new requirements.

## 13. When you are done

1. Fill in the Claude report below.
2. Commit and push to `feature/do-plan-step-one`.
3. A pull request from `feature/do-plan-step-one` into `development` is then opened for the owner to review and merge manually. Do not merge it.

## Claude report

_Claude Code fills in this section._

- Date finished:
- Commits (sha and message):
- Files added or changed:
- How it was checked (Firefox version, about:debugging results, console output):
- Permissions requested, and why:
- Deviations from this handoff, and why:
- Open questions for the owner:
- Acceptance criteria not met, if any:
