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

- A Firefox WebExtension using Manifest V3, written with Chrome portability in mind.
- A controller sidebar or tab that reads the user's instructions.
- Calls to a local model served by AMD Lemonade Server (OpenAI-compatible endpoint) to decide the next action.
- Content scripts that read the driven page (DOM and accessibility tree) and click, type, scroll, and read.
- The driven tab runs in its own Firefox Multi-Account Container so its cookies and logins stay separate.
- A panel with manual pause, review, proceed, and confirm-to-submit controls. The bot never presses submit.

See [../docs/PLAN.md](../docs/PLAN.md) for the full plan. Building starts only when the owner hands off the extension work.
