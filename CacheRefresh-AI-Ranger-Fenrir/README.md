# CacheRefresh-AI-Ranger-Fenrir

This folder holds **Fenrir**, the AI-Ranger Firefox extension.

**Status: phases 1 to 10 and 12.** Clicking the toolbar button (Activate) opens the bot tab and the summons window, each in its own container. Instructions come from marked blocks in the bot tab or from the panel. A local model on Lemonade Server carries them out in up to four summons tabs, one step at a time, and every submit waits for your click. Reading replies on the real assistant sites has not been checked yet.

## What is here

```
CacheRefresh-AI-Ranger-Fenrir/
  manifest.json            Firefox Manifest V3
  README.md                This file
  icons/
    ai-ranger-glyph-*.png          The bow and wolf, for the toolbar button
    ai-ranger-webdriver-foss-*     The whole logo: a still picture and an animated one
                                   (all made in the cacherefresh-branding repository; do not edit them here)
  src/
    adapters/
      platforms.js         Assistant platforms: address and page selectors
    background/
      main.js              Listens for the Activate click and for tabs loading
      activate.js          The two containers, their windows, and the glow
    content/
      bot.js               Runs in the bot tab: finds marked blocks, fills the chat box
      driver.js            Runs in a summons tab: reads the page, performs one action
    controller/
      loop.js              The action loop and the waiting points for the user
      guard.js             Submit guard and the rule for private fields
      actions.js           The actions the model can choose, and the prompt
      model.js             Calls to Lemonade, and the allowed models
      page.js              Reaches a summons tab from the panel
      bot.js               Reaches the bot tab from the panel
      queue.js             Instructions waiting for a driving tab
      layout.js            The four-window layout
    lib/
      browser-api.js       Wrapper around the extension API namespace
    help/                  Setup and use instructions, opened from the panel
    sidebar/               The panel. Everything runs here: bot reading, queue, loops.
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
| `scripting` | Add the glow stylesheet and the page driver to tabs in the summons container, and the block reader to the bot tab. |
| `storage` | Remember the settings, and which bot instructions have already run. |
| Access to all websites (optional) | Asked for at the first Activate click, not at install. The summons tab can be on any website, and reading or driving a page needs access to it. It also lets the panel reach Lemonade on this computer. |

## Load and check

1. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on**.
3. Select `manifest.json` in this folder.
4. The panel opens in the sidebar by itself the first time. To open it later, use the Firefox sidebar menu (View, then Sidebar) and choose "AI-Ranger Fenrir".
5. Click the **AI-Ranger Fenrir** button in the toolbar. Firefox asks for access to websites the first time. Allow it.
6. Check that two new windows open: one on the assistant, in the "AI-Ranger Bot" container, and one titled "AI-Ranger Summons", in the "AI-Ranger Summons" container. The panel shows both as open.
7. In the summons window, go to any website. The page has a glowing green border and an "AI-RANGER SUMMONS" badge, and you can still click and type in it.
8. Start Lemonade Server and download a Gemma model in it. In the panel, under "Lemonade and the local model", click **Check Lemonade**. It finds Lemonade on its usual ports and lists the Gemma, Llama, and Phi models. Other models are not listed.
9. Type an instruction that names a website, such as "Go to example.com and read me the heading", and click **Start**. The steps appear in the panel as they run.
10. Try the controls: **Pause** then **Proceed**; **Review** to approve every step; **Stop**. A step that submits a form waits for **Confirm to submit**, and **Skip this step** refuses it.

A temporary add-on is removed when Firefox closes. Load it again after each restart. The two containers stay, and so does a login made in the bot tab.

The full manual checklist is in [../HUMAN_DEVELOPER_INSTRUCTIONS/A_install_and_test_firefox_extension.md](../docs/HUMAN_DEVELOPER_INSTRUCTIONS/A_install_and_test_firefox_extension.md).

## Run the tests

From this folder, with Node.js 22 or later:

```
node --test
```

Notes:

- The extension needs Firefox 140 or later (`strict_min_version` in the manifest).
- Only one panel is in control at a time: the sidebar or the panel's own window.
- The page driver reads and drives the top page only. Content inside frames is not reached yet.
- The add-on id in the manifest is `ai-ranger-summon-fenrir@cacherefresh.com`. It cannot be changed once the extension is listed.

See [docs/AI_DOCS_INSTRUCTIONS/PLAN.md](../docs/AI_DOCS_INSTRUCTIONS/PLAN.md) for the full plan. Each phase is built when the owner hands it off.
