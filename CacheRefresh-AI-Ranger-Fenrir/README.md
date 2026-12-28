# CacheRefresh-AI-Ranger-Fenrir

This folder holds **Fenrir**, the AI-Ranger Firefox extension.

**Status: phase 1 skeleton.** Fenrir loads in Firefox and opens a sidebar that will become the controller panel. It does not drive any page or call any model yet, and it requests no permissions.

## What is here

```
CacheRefresh-AI-Ranger-Fenrir/
  manifest.json            Firefox Manifest V3
  README.md                This file
  icons/
    icon.svg               Placeholder icon
  src/
    background.js          Logs one startup message
    lib/
      browser-api.js       Wrapper around the extension API namespace
    sidebar/
      sidebar.html         Controller panel shell
      sidebar.css
      sidebar.js
```

There is no build step and no package manager. The folder loads directly.

## Load and check

1. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `manifest.json` in this folder.
4. The sidebar opens by itself the first time. To open it later, use the Firefox sidebar menu (View, then Sidebar) and choose "AI-Ranger Fenrir".
5. Check the sidebar. It shows the heading "AI-Ranger Fenrir", the status line "Phase 1 skeleton: not connected to a model, not driving any page.", a disabled instruction area with a disabled **Start** button, and the disabled **Pause**, **Review**, **Proceed**, and **Confirm to submit** buttons.
6. On `about:debugging`, click **Inspect** next to AI-Ranger Fenrir and open the Console. It shows "AI-Ranger Fenrir background started (phase 1 skeleton), version 0.1.0". Firefox stops an idle background script after a short time, so if the message is not there, click **Reload** next to the extension and look again.
7. On `about:debugging`, check that the extension shows no warnings or errors. In `about:addons`, the Permissions tab for AI-Ranger Fenrir lists no permissions.

A temporary add-on is removed when Firefox closes. Load it again after each restart.

Notes:

- The extension needs Firefox 140 or later (`strict_min_version` in the manifest).
- <!-- Placeholder: confirm this id before any signing or publishing. It cannot be changed once the extension is listed. --> The add-on id in the manifest, `fenrir@cacherefresh-ai-ranger`, is a placeholder. Confirm it before any signing or publishing, because it cannot be changed once the extension is listed.

## Planned

These come in later phases.

- Working pause, review, proceed, and confirm-to-submit controls in the panel. The bot never presses submit.
- A bot tab adapter that reads marked `ranger` instruction blocks from the assistant's replies. Grok first, then Meta AI. The core stays platform agnostic.
- Calls to a local model served by AMD Lemonade Server (OpenAI-compatible endpoint) to decide the next action.
- A content script that reads the driving tab and navigates, clicks, types, scrolls, and reads.
- An Activate toolbar button that brings up the bot tab and the summons window.
- The bot tab runs in the extension's own AI-Ranger Bot container. Driven tabs run in the AI-Ranger Summons container, in their own window, with a glowing border and badge on each driven page.
- Result summaries drafted into the bot's chat box, for the user to send.

Planned additions to the folder:

```
src/
  background/          Controller, action loop, submit guard, Lemonade client
  content/             Driving tab content script (page reading and actions)
  adapters/            One bot tab adapter per assistant platform
tests/                 Unit tests
```

See [../docs/PLAN.md](../docs/PLAN.md) for the full plan. Each phase is built when the owner hands it off.
