# CacheRefresh-AI-Ranger-Fenrir

This folder holds **Fenrir**, the AI-Ranger Firefox extension.

**Status: phase 2.** Clicking the toolbar button (Activate) opens the bot tab and the summons window, each in its own container, and pages in the summons window get a glowing border and badge. Fenrir does not drive any page or call any model yet.

## What is here

```
CacheRefresh-AI-Ranger-Fenrir/
  manifest.json            Firefox Manifest V3
  README.md                This file
  icons/
    icon.svg               Placeholder icon
  src/
    adapters/
      platforms.js         Assistant platforms the bot tab can open on
    background/
      main.js              Listens for the Activate click and for tabs loading
      activate.js          The two containers, their windows, and the glow
    lib/
      browser-api.js       Wrapper around the extension API namespace
    sidebar/               Controller panel
    summons/
      summons.html         First page of the summons window
      glow.css             Glowing border and badge for driven pages
  tests/                   Unit tests
```

There is no build step and no package manager. The folder loads directly.

## Permissions

| Permission | Why |
| --- | --- |
| `contextualIdentities`, `cookies` | Create the two containers and open tabs in them. |
| `scripting` | Add the glow stylesheet to tabs in the summons container. |
| Access to all websites (optional) | Asked for at the first Activate click, not at install. The summons window can be on any website, and the glow needs access to the page. |

## Load and check

1. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `manifest.json` in this folder.
4. The panel opens in the sidebar by itself the first time. To open it later, use the Firefox sidebar menu (View, then Sidebar) and choose "AI-Ranger Fenrir". It shows the bot tab and the summons window as "Not open".
5. Click the **AI-Ranger Fenrir** button in the toolbar. Firefox asks for access to websites the first time. Allow it.
6. Check that two new windows open: one on the assistant, with the "AI-Ranger Bot" container shown in the address bar, and one titled "AI-Ranger Summons", with the "AI-Ranger Summons" container. The panel now shows both as open.
7. In the summons window, go to any website. The page has a glowing orange border and an "AI-RANGER SUMMONS" badge at the top, and you can still click and type in it. A normal tab on the same website has no glow.
8. Click the toolbar button again. Both windows come to the front and no new ones open.
9. On `about:debugging`, check that the extension shows no warnings or errors.

A temporary add-on is removed when Firefox closes. Load it again after each restart. The two containers stay, and so does a login made in the bot tab.

## Run the tests

From this folder, with Node.js 22 or later:

```
node --test
```

Notes:

- The extension needs Firefox 140 or later (`strict_min_version` in the manifest).
- <!-- Placeholder: confirm this id before any signing or publishing. It cannot be changed once the extension is listed. --> The add-on id in the manifest, `fenrir@cacherefresh-ai-ranger`, is a placeholder. Confirm it before any signing or publishing, because it cannot be changed once the extension is listed.

## Planned

These come in later phases.

- Working pause, review, proceed, and confirm-to-submit controls in the panel. The bot never presses submit.
- A bot tab adapter that reads marked `ranger` instruction blocks from the assistant's replies. Grok first, then Meta AI. The core stays platform agnostic.
- Calls to a local model served by AMD Lemonade Server (OpenAI-compatible endpoint) to decide the next action.
- A content script that reads the driving tab and navigates, clicks, types, scrolls, and reads.
- Result summaries drafted into the bot's chat box, for the user to send.

Planned additions to the folder:

```
src/
  background/          Controller, action loop, submit guard, Lemonade client
  content/             Driving tab content script (page reading and actions)
  adapters/            One bot tab adapter per assistant platform
```

See [../docs/PLAN.md](../docs/PLAN.md) for the full plan. Each phase is built when the owner hands it off.
