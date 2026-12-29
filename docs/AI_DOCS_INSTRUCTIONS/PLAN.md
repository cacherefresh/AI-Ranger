# AI-Ranger Plan

Status: phases 1 to 10, 12, 20, and 21 are built. Phase 11, the Firefox Add-ons listing, is the owner's. Reading the bot's replies on the real Grok and Meta AI sites has not been checked yet. See section 8.

## 1. Goal

The user talks to their chat assistant on their phone or laptop. On the laptop, a **bot tab** shows that assistant's conversation, and AMD Lemonade Server (a local OpenAI-compatible endpoint) works with the Fenrir Firefox extension to carry out what the bot says on a separate **driving tab**.

AI-Ranger is platform agnostic. The bot tab can be Grok, Meta AI, or any other chat assistant. Support for a platform is one small adapter (section 5).

### Minimum viable product (MVP)

- The user clicks **Activate** in Firefox. The extension brings up its two containers: the bot tab in the bot container, and the summons window (see "Activate" and "Two containers" below).
- One **bot tab**, opened by the extension on Grok and signed in by the user.
- One **driving tab**, in the **summons container** and the **summons window** (see "Two containers" below). Driving several tabs at once comes later.
- When the Grok bot gives an instruction, the local model on Lemonade Server works out the steps and the extension drives the driving tab, following the action loop and safety rules in this plan.
- The user approves every submit-like step.

### Screen layout (after the MVP)

The longer-term layout is a 2x2 quadrant:

| Position | Contents |
| --- | --- |
| Top left | The bot tab (the assistant's output). |
| Top right | The summons window, holding the driven tabs. |
| Bottom left | Lemonade, visible so it can be monitored. |
| Bottom right | Reserved for a future control panel. It shows the user's bots, the Lemonade server, and the pages being run, and the user interacts with all of them from there. It shows which bot controls which page (usually just one), with a particle-beam effect from the list of bots to the page each one controls. |

### Open issue: window placement (come back to this after the MVP)

**The bug.** On Ubuntu with GNOME on Wayland, **Arrange windows** gives the four windows the right size but does not move them. They end up cascaded on top of each other. The desktop ignores the place a program asks for (`left` and `top` in `windows.update`). This is the desktop's rule for every program, so the extension cannot change it.

**What the user does today.** The panel says when this happens. The user puts each window in its corner by hand: click it, then the Windows key with 7, 9, 1, or 3 on the number pad. The quick use steps and the guide explain it.

**The fix the owner chose: SplitView-Window Mode (phase 14, not built).** A toggle in the panel.

- On: the bot tab and the first driven tab sit side by side in one Firefox window, using Firefox's split view. Lemonade and the panel do not need to be in it.
- Off: the four quadrants, as now.

What was found, so the next agent does not look it up again (Firefox 161):

- A split view holds two tabs, no more.
- An extension can only read split views. Each tab has `splitViewId`, and `tabs.query` and `tabs.onUpdated` know it. There is no call that makes a split view. Check newer Firefox for one before building.
- Without such a call, the extension can still do most of the work: put the bot tab and the first driven tab next to each other in one window and select both with `tabs.highlight`. The user then right-clicks one of them and chooses **Open in Split View**. `splitViewId` tells the extension when that is done.
- Moving one tab of a split view to another window moves the whole split view. Going back to the quadrants needs **Separate Split View** first, or code that allows for it.
- Each tab keeps its own container in a shared window, so the bot container and the summons container stay apart.

Other ways that were looked at:

- **Firefox in X11 mode.** Starting Firefox with `MOZ_ENABLE_WAYLAND=0` uses the older display mode, where programs may place their own windows. **Arrange windows** should then work as it is. This is not verified: it needs a try on a real desktop. If it works, it can be a setup option.
- **One page with four frames.** Ruled out. Assistant sites such as Grok forbid being shown inside another page, all frames would share one container, and taking away a site's protection goes against section 4.

## 2. Repository layout

- `README.md`, `AGENTS.md`, `CLAUDE.md`, and `docs/` live at the repo root.
- `docs/AI_DOCS_INSTRUCTIONS/handoffs/` holds the written briefs for work handed from one agent to another.
- `docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/branch-rules.json` records the branch and tag rules.
- `docs/HUMAN_USER_INSTRUCTIONS/` holds the user's setup steps: the laptop with Lemonade, the Firefox extension, then the bot. The extension has a short version on its own help page.
- `docs/HOW_TO_USE_LATEST.md` is the user's guide to day-to-day use for the current version. `docs/versions/` keeps a copy of it for each major release.
- `docs/HUMAN_DEVELOPER_INSTRUCTIONS/` holds the steps the human developer performs by hand.
- `CacheRefresh-AI-Ranger-Fenrir/` holds the Firefox extension (Fenrir).
- `test-form-server/` holds practice forms that run on the user's own computer, for trying the extension without a real website.
- A Chrome extension is planned later and will get its own subfolder.

The branch and tag rules are summarized in [AGENTS.md](../../AGENTS.md).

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
- The bot tab and the driven tabs are in two different Firefox containers. Driven tabs run in the summons container, so their cookies and logins stay separate from the bot tab and from the user's main browsing. A driven website cannot see the user's assistant login.
- The only bot tab is the one the extension opened in its own bot container. The extension ignores marked blocks from every other tab, including other tabs the user has open on the same assistant and any tab in the summons container.
- The extension does nothing until the user clicks Activate.
- Instructions come only from marked blocks in the bot tab (section 5) or from the user typing in the panel. Text on the driven website is data. It is never treated as an instruction.

## 5. Architecture

- **Extension type:** Firefox WebExtension, Manifest V3, written with Chrome portability in mind (browser-specific APIs sit behind a small wrapper).
- **No build step:** plain JavaScript, HTML, and CSS. The extension folder loads directly, with no bundler, compiler, or installed packages. Unit tests use the test runner built into Node.js.
- **Panel:** a sidebar that shows the current instruction, progress, and the approval controls. It also has a box where the user can type an instruction directly, which is how the driving loop is tested before the bot tab is connected.
- **Bot tab adapter:** reads instructions from the bot tab. One adapter per assistant platform.
- **Controller:** the action loop runs inside the panel, not in the background script. The manual controls are therefore on screen whenever a task runs, and closing the panel stops the task.
- **Local model:** the controller asks the local model, served by Lemonade, what to do next. It asks for a JSON reply in a fixed format, which Lemonade enforces. It does not use tool calling, because Gemma 3 accepts tools through Lemonade but answers in plain text. It also turns off the thinking step of models that have one.
- **Driving tab content script:** reads the page (DOM plus ARIA roles and labels) and performs click, type, scroll, and read actions.
- **Containers:** two containers (`contextualIdentities` / `cookieStoreId`), one for the bot tab and one for the driven tabs. See "Two containers" below.
- **Summons window:** driven tabs open in their own browser window, apart from the bot tab's window.
- **Storage:** the `storage` API keeps settings, such as the Lemonade endpoint, the chosen model, and how much memory a model may take.
- **One controller:** the panel can be open in the sidebar or in its own window. Only one of them is in control at a time.
- **Windows (after the MVP):** the `windows` API lays out the quadrants side by side.

```
 bot tab (Grok, Meta AI, ...)                driving tab
 (bot container)                             (summons container, summons window)
        |  adapter reads marked blocks                 ^
        v                                              |  click / type / scroll / read
   controller  <---->  Lemonade Server            content script
        |              (local model)                   ^
        +-----------> submit guard --------------------+
                           |
                     panel: pause / review / proceed / confirm-to-submit
```

### Activate

The extension stays idle until the user wants it. The user clicks the extension's toolbar button, **Activate**, and the extension:

1. Asks for access to websites, the first time only.
2. Creates the bot container and the summons container if they do not exist yet.
3. Opens the summons window with one driving tab in the summons container.
4. Opens the bot tab in a window of its own, in the bot container, on the assistant platform chosen in the settings (Grok for the MVP). The first time, the user signs in there.
5. Opens the panel.

If the extension is already active, clicking the button brings the bot tab and the summons window back to the front and does not open them twice. The panel's **Stop** button stops a running task. From phase 6, when the bot tab is read, the panel also has a **Deactivate** control that stops listening to the bot tab. Closing the bot tab or the summons window also deactivates that side.

### Two containers

The extension keeps the bot and the driven websites apart with two Firefox containers.

| Container | Holds | Notes |
| --- | --- | --- |
| Bot container | The bot tab. | Created by the extension and named "AI-Ranger Bot". The extension always uses this container and opens the bot tab in it itself. The user signs into their assistant here once, and Firefox keeps that login in the container. |
| Summons container | Every tab the extension drives. | Created by the extension and named "AI-Ranger Summons". All driven tabs share its cookies with each other, so the user signs into a website once and every driven tab sees it. |

The two are never the same container, and neither is a container the user made.

The extension listens only to the bot tab it opened in the bot container. If the user has the same assistant open in other tabs or other containers, those tabs are ignored, so the extension cannot confuse them with the bot tab.

Driven tabs open in the **summons window**, a separate browser window. The usual arrangement is the bot tab's window on one side and the summons window on the other.

Each driven page shows that it is being driven: a glowing animated border around the page and an "AI-RANGER SUMMONS" badge. The extension draws these with a stylesheet added to each tab in the summons container. No script runs in the page for it, no elements are added to the page, and it does not block clicks. If the user declines access to websites, everything still opens, but websites in the summons window have no glow. Firefox also marks every tab in the summons container with the container's color and name. Firefox does not let an extension make that marker glow, which is why the glow is drawn inside the page.

A later option is to pulse the color of the summons window's own frame. It needs the `theme` permission and replaces the user's Firefox theme in that window, so it is left out unless the in-page border is not enough.

### Bot tab and adapters

The core of the extension does not know which assistant platform is in use. Each platform has an adapter with a small, fixed interface:

- `matches(url)`: whether this adapter handles the tab.
- `readNewBlocks()`: return any new marked instruction blocks from the bot's replies.
- `draftReply(text)`: put text into the chat box without sending it.

As built, an adapter is data, not code: the site's address, the selector of its chat box, and optionally the selectors of the bot's replies and of the user's own messages. One shared script reads the page with them. Without a replies selector, a block counts when the page shows it as a code block labeled `ranger` outside the chat box.

Adapters exist for Grok and Meta AI, and the user can describe another assistant in the panel. The script only reads the page and fills the chat box. It never clicks send.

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
- A block that appears while the bot tab is open is shown in the panel's instruction box, where the user can change it and click Start. With the panel's **Auto mode** on, it starts by itself when its turn comes instead. Auto mode is off until the user turns it on. A block that was already in the conversation when the bot tab loaded joins the queue on hold, and runs only after the user clicks to run it. This stops old instructions from running when a conversation is opened or reloaded.
- For platforms that do not show code blocks, the fallback markers are a line containing `[[RANGER]]` before the instruction and `[[/RANGER]]` after it.

The user teaches their bot this format once, by pasting a short setup prompt into the conversation. The prompt is in [3_connect_your_bot.md](../HUMAN_USER_INSTRUCTIONS/HUMAN_SETUP_INSTRUCTIONS/3_connect_your_bot.md), and the help page repeats it.

### Reporting back to the bot

When a task finishes, pauses, or fails, the extension writes a short result summary into the bot tab's chat box as a **draft**. The user presses send. The extension never sends it.

### Action loop

1. Take the next instruction from the queue (a marked block from the bot tab, or text typed in the panel).
2. Read the driving tab: a compact view of interactive elements, each with a stable element id.
3. Send the instruction, the page view, and the recent action history to the local model.
4. The model replies with one action, as JSON in a fixed format that offers only the elements on the page:
   - `navigate` (url)
   - `click` (element id)
   - `type` (element id, text)
   - `press_enter` (element id)
   - `scroll` (direction, amount)
   - `read` (more of the page text, when it was cut off)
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
- Clicking buttons labeled save, update, upload, create, add, remove, search, finish, accept, or approve. Such buttons often send through a script, with no form for the page-side guard to catch.
- Pressing Enter. The `press_enter` action always waits for the user.
- Typing into a password field or a one-time-code field. This is always refused.
- Any action that would start a purchase, send a message, or sign in.

When the guard triggers, the panel shows the pending action for review, and only the user's confirm-to-submit click lets it happen.

The guard also checks `navigate`. Only `http` and `https` addresses are allowed. Opening a site that the instruction names runs by itself. Opening any other site pauses for the user's proceed click, so that text on a web page cannot send the driving tab somewhere the user did not ask for.

### Saving the user's time (phases 15 to 19, not built)

**The goal.** The owner's main goal is to save the user's time. Before AI-Ranger, the user read the bot's directions in the chat, then opened the pages, typed into the fields, and signed in by hand. Now, when the bot says to open something or fill something in, AI-Ranger does that part. The user checks the result and makes the clicks that matter.

**What stays as it is.** The safety rules in section 4 do not change. There is no setting that lets submit buttons run without the user: the owner decided against one on 2026-12-29. Sign-ins stay with the user. The user presses send in the bot's chat.

**Phase 15: look-ups run by themselves. Dropped.** The owner said no on 2026-12-29: a search is a submit, so the user clicks it. The extension may fill in the search box. What follows is kept only as a record of the proposal. Today a search waits for **Confirm to submit**, because a search box is a form. A look-up changes nothing on the website, so that wait only costs time. A step counts as a look-up only when all of these are true:

- It submits a form that uses GET, or it presses Enter in a search box (`type=search`, `role=searchbox`, or inside `role=search`).
- The form sends to the same website the page is on.
- The form has no password or code field.

Everything else that submits still waits for the user. A GET form to the same site does nothing that `navigate` to that site cannot already do, so this gives page content no new way out. This would have changed the wording of the "never presses submit" rule. See open question 7.

**Phase 16: fill a whole form in one pass.** Today each field costs one model call of a few seconds, and the model writes the text itself. That is slow for long text, and the model can change the words. Instead:

- The bot lists each value in its block as `Label: value`.
- The extension types every value exactly as the bot wrote it. The local model never rewrites it. It only decides which field a value belongs in.
- A value whose label matches exactly one field on the page is filled at once, without the model.
- The model gets one call for the rest: a new `fill` action that maps the remaining values to fields. It covers text boxes, lists, checkboxes, and radio buttons.
- Each field flashes as it is filled. Fields the user changed by hand are left alone, as now. Password and code fields are never filled.
- Then the task stops before the submit, as now. The user reads the form and clicks.
- A fill counts as one step toward the step limit.

**Phase 17: carry on after the user's own click.** Today, when a step waits for **Confirm to submit** and the user clicks the website's own button instead, the task keeps waiting. Instead, the task notices that the page moved on, notes that the user did the step, and continues. Sign-in works the same way: when a page shows a password field, the task waits and says so, the user signs in in the summons window, and the task continues by itself once the sign-in page is gone.

**Phase 18: one keypress to report back.** The result is already put in the bot's chat box. Also bring the bot window forward and put the cursor in the chat box, so the user only presses Enter. The extension still never presses send.

**Phase 19: bot setup message for forms.** Tell the bot to list values as `Label: value`, to say where to stop, and that look-ups run by themselves while anything that sends or saves waits for the user.

**Order.** Phase 16 first, the largest saving. Then 17, which matters more now that every search waits for the user: the user clicks the website's own Search button and the task reads the results. Then 18 and 19 together. These come before phases 13 and 14.

**How the owner tests it.**

The practice pages in `test-form-server/` cover all three.

1. A search, with the answer going back to the bot. The search box is filled in, the user clicks Search, and the task reads the results.
2. A form with ten or more fields, filled in one pass and stopped before the submit.
3. A task across several pages with a sign-in in the middle.

### Look and branding (phases 20 and 21, built)

The owner wants AI-Ranger to look like the owner's other product, AI-Paladin (https://github.com/cacherefresh/AI-Paladin, logo files in its `assets/logo/` folder), in green.

**Phase 20: a green glow. Built.** The summons window's orange became green, the forest green of Robin Hood's band. The colors:

| Use | Color |
| --- | --- |
| Deep green: the badge and dark parts | `#195905` (Lincoln green) |
| Main green: the border, the glow, and the field outline | `#2fa32f`, the green of the bow in the logo. It is a little brighter than plain forest green (`#228b22`), so it shows on dark pages. |
| Light green: the pulse of the glow, and the panel's accent in the dark theme | `#7ed35f` |

What changes:

- `src/summons/glow.css`: the border, the "AI-RANGER SUMMONS" badge, and the pulse. Today these are `#ff9d1f` and `#ffd28a`.
- `src/content/driver.js`: the outline that flashes on the field being worked on.
- `src/summons/summons.css`: the summons start page.
- `src/sidebar/sidebar.css`: the panel's accent in the dark theme, amber `#f2b84b` today, so the panel matches.
- The summons container's color in Firefox, `orange` today, becomes `green`. Firefox offers only named container colors, and `green` is one. A container made by an earlier version stays orange, so Activate sets the color when it differs (`contextualIdentities.update`). The bot container stays blue, so the two still look different. The container icon may change from `fence` to `tree`, which suits a forest.
- The guide, the help page, and the setup steps say "orange" in several places. They change in the same commit.
- The field outline must stay easy to see on white pages and on green websites. Check it on the practice pages.

**Phase 21: the AI-Ranger logo and icons.** AI-Paladin's logo design, in green:

| Part of the square | AI-Paladin | AI-Ranger |
| --- | --- | --- |
| Top left | "AI-Paladin", glowing teal | "AI-Ranger", glowing forest green |
| Top right | A glowing shield with bricks and a gold edge | A glowing green bow and arrow, with a dark shadow wolf like Fenrir in front of it, ringed by a purple glow |
| Bottom left | The ℂacheℝefresh logo: the gold peace dove between the ℂ and the ℝ, the raven sitting on the ℝ, and "ℂACHE ℝEFRESH" below | The same, unchanged |
| Right side, one letter per line | "SECURITY FOSS", in green | "WEBDRIVER FOSS", in green, in two columns side by side: "WEBDRIVER" in one and "FOSS" in the other. The owner chose this on 2026-12-29. Two columns make the letters half as tall again as one column would. |

- **Slightly animated GIF**, like AI-Paladin's: the dove flaps its wings and the wolf's purple glow pulses with the wingbeat. The bow and arrow stay still.
- **Colors.** The greens come from phase 20. The purple matches the ℂ and ℝ in the company logo. A gold edge on the bow, like the gold edge on AI-Paladin's shield, ties the two logos together.
- **Sizes.** 128, 256, and 512 px, as in AI-Paladin.
- **How to make it.** The logo is made in the owner's branding repository (https://github.com/cacherefresh/cacherefresh-branding), the same way as AI-Paladin's: the script `source/ai-ranger-badge/make_ai_ranger_gifs.py` there draws it from the company logo art, with the bow and the wolf as two SVG files. The finished badge (`assets/logo/ai-ranger-webdriver-foss-*.gif`) and the bow and wolf alone (`ai-ranger-glyph-*.png`) are built there. They are not in the extension yet. The script and the source art stay in that repository. Only the finished pictures are copied into `CacheRefresh-AI-Ranger-Fenrir/icons/`, and the README shows the logo from this repository's own copy.
- **An original wolf.** Draw our own wolf from the old Norse tales. It must not copy a wolf from a game, film, or other brand.

Where the logo is used:

| Place | How big Firefox shows it | What to show |
| --- | --- | --- |
| Firefox Add-ons listing and `about:addons` | 48 to 128 px | The whole square, as on AI-Paladin's VS Code extension |
| Toolbar button and panel title | 16 to 32 px | The bow, arrow, and wolf alone, because the whole square cannot be read that small. The owner chose this on 2026-12-29. |
| Panel header and help page | Any size | The animated GIF. A picture on the extension's own page animates. |
| README | About 200 px | The animated GIF |

- **Does Firefox animate an icon?** Not tried. The toolbar button and the add-ons manager use still pictures. Mozilla's documentation does not say. AI-Paladin's VS Code icon is a still of the first frame (wings up), because the VS Code Marketplace takes a still picture. Test first whether an animated GIF moves in the Firefox toolbar and in `about:addons`. If it does not, use the first frame there as a still PNG. If it does, keep the toolbar icon still while nothing runs and animate it only while a task runs, so it does not move all day.
- **The listing icon** is uploaded separately on Firefox Add-ons. Use the 128 px still unless the upload accepts the GIF.
- **No remote pictures.** Every icon ships with the extension. Nothing is loaded from the internet.
- **The company name.** AI-Ranger writes it as AI-Paladin does: ℂacheℝefresh in text people read, and plain `cacherefresh` in names, addresses, and code. The rule is in [AGENTS.md](../../AGENTS.md). In this phase the extension's display name becomes "ℂacheℝefresh's AI-Ranger Fenrir", matching "ℂacheℝefresh's AI-Paladin". First check that Firefox and Firefox Add-ons accept those two letters in a name. If they do not, the name stays "AI-Ranger Fenrir" and the company name goes in the summary.
- **Names and logos.** The Apache-2.0 license does not give others the right to use the owner's names or logos (section 6 of the license). Decide whether to say so in a `NOTICE` file.
- **Docs in the same commit:** README (logo at the top), the help page, and the listing steps in `docs/HUMAN_DEVELOPER_INSTRUCTIONS/D_list_on_firefox_addons.md` (which icon to upload).

## 6. Models

- American models only.
- Default: Google Gemma. Gemma 4 26B A4B where the computer has the memory for it, and Gemma 3 4B on smaller computers.
- Fallbacks: Meta Llama or Microsoft Phi.
- Never use Chinese models such as Qwen or DeepSeek, even if Lemonade lists them as defaults.

### Model choices (phase 13, not built)

New models come out every month. Neither the user nor a new version of the extension should have to keep up with them by hand, and nothing here may depend on one particular computer.

- **Three choices in the panel.** Each shows the model behind it, its size, and its measured time per step.

  | Choice | What it is for |
  | --- | --- |
  | **Low memory** | The smallest model that can do the job, for small computers or when other programs need the memory. It makes more mistakes, and the panel says so. |
  | **Fast** | The quickest model that passes the built-in check. The default. |
  | **Max reasoning** | The best model the computer can run, with its thinking step turned on where that helps. Slower. |

  On a small computer, two or all three choices may be the same model. The panel then says so and does not pretend there is a difference.
- **Picked for this computer.** The choice comes from the memory and graphics Lemonade reports and from the user's memory setting, not from a model name written in the code.
- **Browse better models.** A list of the models Lemonade offers that this computer can run, with their download sizes. The user clicks to download one.
- **New models.** When Lemonade offers a model the extension has not seen before, or an update to a downloaded one, the panel says so. Nothing is downloaded or switched without the user's click, because downloads are large.
- **Try before switching.** A short built-in check runs a new model on a few fixed situations with known right answers and times it. Size alone is not enough: in tests, a 7 GB model was slower and worse than a 17 GB one.
- **The model rules still hold.** Only American models from the allowed families are offered, however new or popular another one is.

What Lemonade already gives: its full model list (`/models?show_all=true`) has each model's size, labels, whether it is downloaded, and whether an update is available, and `/system-info` has the computer's memory and graphics. It does not give usable release dates, so "new" has to mean "not on the list last time".

Still to decide: where the allowed families are kept, so that a new American family can be added without a new version of the extension. A list fetched from the internet would be data, not code, but it would be the extension's first contact with a server other than Lemonade and the websites in use.

## 7. Hardware and operating system

| | Minimum | Recommended |
| --- | --- | --- |
| Processor | A recent AMD Ryzen with built-in graphics | The same |
| Memory (RAM) | 32 GB | 64 GB or more |
| Model | Gemma 3 4B (about 3.5 GB). It works, but it makes mistakes. | Gemma 4 26B A4B (about 18 GB). In tests it carried out every task correctly, at about 4 seconds a step on built-in graphics. |
| Graphics | Built-in graphics | Built-in graphics. A graphics card with 8 GB of its own memory (VRAM) speeds up the small model, but the recommended model does not fit in it. |
| NPU | Not needed | Optional. Handy mostly for using less power, such as on battery, rather than for speed. |

The panel has a setting for how much of the computer's memory a model may take, and suggests the largest downloaded model within it.

The setup steps do not use the NPU. Lemonade needs its separate NPU engine, and a model made for it, before it can run a model there.

Operating system: Windows or Linux. The extension itself does not depend on the operating system. Running AI-Ranger under a dedicated local user account is recommended on either one.

## 8. Phases and milestones

| Phase | Milestone | Notes |
| --- | --- | --- |
| 0 | Plan and repo setup | Done. README, plan, agent conventions, human developer instructions, Fenrir placeholder. |
| 1 | Extension skeleton | Done. Manifest, sidebar panel shell with disabled controls, background script, browser API wrapper. No permissions. See [handoff 0001](handoffs/0001-phase-1-extension-skeleton.md). |
| 2 | Activate, containers, and summons window | Done. The Activate toolbar button. Create the bot container and the summons container. Open the bot tab in the bot container, and one driving tab in the summons window with the glowing border and badge. Also unit tests, lint, and the QA workflow for GitHub Actions. |
| 3 | Page reading | Done. Page snapshot with stable element ids. |
| 4 | Lemonade connection and action loop | Done. Settings, local model calls, JSON reply format, step limits. Instructions typed in the panel. |
| 5 | Approval panel and submit guard | Done. Pause, review, proceed, confirm-to-submit, plus stop and skip. Tried with a real model: the guard held, but the small model makes mistakes. See open question 2. |
| 6 | Bot tab with the Grok adapter | Built. Marked blocks from the bot tab join the queue, and Deactivate stops listening. Checked on a test page. Not yet checked in a signed-in Grok conversation: see open question 5. |
| 7 | Report back | Built. Results, and questions when the user chooses, are put in the bot's chat box as drafts. The user sends them. |
| 8 | Second adapter | Built, not checked on the live site. A Meta AI entry, and "Another assistant", which the user describes with a web address and selectors. |
| 9 | Several driving tabs | Built. Up to four tabs in the summons container, one task each. A block names its tab with a first line such as `tab: 2`. |
| 10 | Quadrant layout | Built. **Arrange windows** tiles the four windows. Known bug: desktops that do not let programs place windows, such as GNOME on Wayland, only get the sizes. See "Open issue: window placement" in section 1. |
| 11 | Listing on Firefox Add-ons | Prepared, not submitted. The text, privacy policy, notes for reviewers, and screenshots are in [firefox_addons_listing/](../HUMAN_DEVELOPER_INSTRUCTIONS/firefox_addons_listing/README.md). The owner submits it with [D_list_on_firefox_addons.md](../HUMAN_DEVELOPER_INSTRUCTIONS/D_list_on_firefox_addons.md), after the release to `sanctuary`. |
| 12 | Control panel | Built, first version. The panel shows the bot, the queue, the driven tabs, and Lemonade with its model and memory settings, and it draws a moving beam from the bots to each tab a bot task drives. In the quadrant layout it has a window of its own. It shows the one bot tab, not a list of several bots. |
| 13 | Model choices | After the MVP. The panel offers **Low memory**, **Fast**, and **Max reasoning**, each picked for the user's own computer, tells the user about new models, and has **Browse better models**. See "Model choices" in section 6. |
| 14 | SplitView-Window Mode | After the MVP. A toggle in the panel: the bot tab and the first driven tab side by side in one window, or the four quadrants. It is the answer to the window placement bug. See "Open issue: window placement" in section 1. |
| 15 | Look-ups run by themselves | Dropped. The owner said no: a search is a submit and waits for the user. See "Saving the user's time" in section 5. |
| 16 | Fill a whole form in one pass | Next. Values are typed exactly as the bot wrote them. Exact label matches need no model call, and one `fill` action covers the rest. |
| 17 | Carry on after the user's own click | Next. The task continues when the user clicks the website's own button or signs in. |
| 18 | One keypress to report back | Next. The cursor is put in the bot's chat box after the result is drafted. |
| 19 | Bot setup message for forms | Next. The bot lists values as `Label: value`. |
| 20 | Green glow | Built. The summons window, the field outline, and the summons container change from orange to Robin Hood's forest green. See "Look and branding" in section 5. |
| 21 | AI-Ranger logo and icons | Built. The logo is made in the owner's branding repository. The toolbar button shows the bow and wolf alone, the add-ons manager shows the whole logo as a still picture, and the panel, the help page, and the README show the animated logo. Not done: the display name with ℂacheℝefresh in it, which waits on a check that Firefox Add-ons accepts those letters. See "Look and branding" in section 5. |
| Later | Chrome port | Chrome extension in its own subfolder. |

Each phase is built when the owner hands it off. The MVP is phases 1 to 6. Phases 15 to 19 serve the owner's main goal, saving the user's time, and come before phases 13 and 14. Phase 20 is small and can go in at any time. Phase 21 comes before the listing (phase 11), because the listing uses the icon.

## 9. Decisions made

| Question | Decision |
| --- | --- |
| How does the extension know what in the bot tab is an instruction? | Only marked `ranger` blocks in the bot's replies. |
| Should a search run without the user's click? | No. Decided 2026-12-29. A search is a submit. The extension fills in the search box and the user clicks. |
| Should a setting let submit buttons run without the user's click? | No. Decided 2026-12-29. Steps that send, save, buy, or sign in always wait for the user. Time is saved in other ways: see "Saving the user's time" in section 5. |
| What color is the summons glow? | Green, the forest green of Robin Hood's band, in place of orange. Decided 2026-12-29. Phase 20. |
| What does the logo look like? | AI-Paladin's design in green: a green bow and arrow with a Fenrir-like wolf in a purple glow, the company's dove and raven, and "WEBDRIVER FOSS" down the right side in two columns. Slightly animated. Decided 2026-12-29. Phase 21. |
| What does the toolbar button show? | The bow, arrow, and wolf alone. The whole logo is used where there is room for it. Decided 2026-12-29. |
| What data does the extension declare to Mozilla? | `websiteContent` and `browsingActivity`. Page text and addresses go to Lemonade, which is outside the browser, and Mozilla's definition of sharing data covers that. |
| Which license? | Apache-2.0. Decided 2026-12-29. The logo says "FOSS", so the license stays open source. |
| How is the company name written? | ℂacheℝefresh in text people read, plain `cacherefresh` in names, addresses, and code, as in AI-Paladin. Decided 2026-12-29. |
| Does the extension report back to the bot? | Yes, as a draft in the chat box. The user presses send. |
| Which assistant platforms? | Any, through adapters. Grok first, Meta AI second. |
| How many driving tabs? | One driven at a time for the MVP. All driven tabs live in the summons container and the summons window. |
| Do the bot tab and the driven tabs share a container? | No. The bot container and the summons container are always different. |
| Which container is the bot tab in? | Always the extension's own "AI-Ranger Bot" container. Other tabs open on the same assistant are ignored. |
| How does the user start the extension? | By clicking Activate, the toolbar button. It brings up the bot tab and the summons window. |
| How does the user see which tabs are being driven? | They are in the summons window, and each driven page has a glowing border and an "AI-RANGER SUMMONS" badge. |
| Which operating systems? | Windows and Linux. |
| When do the GitHub Actions QA tests run? | The workflow is set up once, then runs automatically on every pull request. |
| Plain JavaScript or TypeScript with a build step? | Plain JavaScript with no build step. It is the simplest to review for Firefox Add-ons. |
| How does the driving tab get to a website? | A `navigate` action. Sites the instruction does not name need the user's proceed click. |
| Can the model press Enter? | Yes, with a `press_enter` action that always waits for the user's confirm-to-submit click. |
| When does the extension get access to websites? | When the user starts the driving tab, not at install. |
| What happens to blocks already in the conversation when the bot tab loads? | They join the queue on hold until the user clicks to run them. |
| Where can the Lemonade address point? | Only at the same computer (`localhost`). |
| Which Firefox versions? | Firefox 140 or later. |
| Where does the action loop run? | In the panel. Closing the panel stops the task. |
| What can the user do with a step that is waiting? | Approve it (Proceed, or Confirm to submit for a submit-like step) or skip it. A skipped step is not run, and the model is told. |
| What add-on ID does Fenrir use? | `ai-ranger-summon-fenrir@cacherefresh.com`. It is permanent once the extension is listed. |
| How are later drivers named? | `ai-ranger-summon-` and the driver's own name. Fenrir is only the Firefox extension. |
| Is AI-Ranger only for forms? | No. It drives any website interaction: opening pages, clicking, reading, and filling in. Forms are one use. |
| Will the model choice stay fixed? | No. Phase 13 replaces named models with three choices that fit the user's computer: low memory, fast, and max reasoning. Until then the panel suggests the largest downloaded model within the memory setting. |
| Which model? | Gemma 4 26B A4B where memory allows, with its thinking step turned off: thinking made each step three times slower and no better. |

## 10. Open questions

1. When the user talks to the bot from their phone, does the bot tab on the laptop show the new replies without a reload? If it does not, the options are to reload the bot tab on a timer or to talk to the bot in the laptop tab. This needs a test with Grok before phase 6.
2. Which model suits a computer with 32 GB of memory? Gemma 3 4B makes mistakes: it can skip a field, try to submit too early, or miss that it already has the answer. Gemma 4 26B A4B carried out every test task correctly but takes about 18 GB. Gemma 4 E4B and 12B were slower and no better than it.
3. What Lemonade port should the extension use by default? Lemonade's default port differs between versions (13305 in newer ones, 8000 in older ones). The plan is to try both and keep the address as a setting. This needs a check against the installed Lemonade in phase 4.
4. Answered: Apache-2.0, the license file the repository already carries. The owner settled it on 2026-12-29. The logo says "FOSS", so the license must stay open source.
5. Does reading replies work on the real Grok page? The chat box selector was checked against the live site. Reading replies needs a signed-in conversation, so the owner tests it. Meta AI needs the same test.
6. Answered: on desktops that do not let programs place windows, the layout will be SplitView-Window Mode (phase 14). Still open: does Firefox in X11 mode let **Arrange windows** work on such a desktop? It needs a try on a real desktop.
7. Answered: no. A search waits for the user's click like every other submit. The extension may fill in the search box.
8. How should a button that sends through a script be stopped? The page-side guard catches every real form submit. A button that sends with a script and no form is caught only when its label says so (send, save, search, and so on). A button with an unusual label can still send without the user's click. The practice page `test-form-server/pages/tricky.html` has such a button. Options: make every button wait unless it only opens or closes part of the page, which costs clicks on home-made lists and date pickers, or hold every request that sends data from a driven tab until the user confirms, which is more work. Not decided.
9. Answered: the right side of the logo says "WEBDRIVER FOSS", in two columns, one for each word.
10. Answered: the toolbar button shows the bow, arrow, and wolf alone. The whole square is used on the listing, in `about:addons`, in the panel header, and in the README.
11. Answered: yes. AI-Ranger follows AI-Paladin's rule for the company name. Still to check in phase 21: do Firefox and Firefox Add-ons accept ℂ and ℝ in an extension's name?
