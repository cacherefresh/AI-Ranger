# How to use AI-Ranger

This guide describes version **0.4.0**.

Your bot, or you, give an instruction, and a model running on your laptop carries it out on a website while you approve every submit.

## Set it up first

Setup is in three files in the `docs/HUMAN_USER_INSTRUCTIONS/HUMAN_SETUP_INSTRUCTIONS/` folder of the AI-Ranger repository. Do them once, in this order:

1. `1_set_up_laptop_with_lemonade.md`: Lemonade Server and a model.
2. `2_set_up_firefox_extension.md`: Firefox and the extension.
3. `3_connect_your_bot.md`: teaching your bot to give instructions.

They are also inside the extension: click **How to set up and use** at the top of the panel.

## What you see

When it is running you will see three things:

- **The panel**, in the Firefox sidebar. It shows your bot, the pages being driven, and Lemonade, and it has the Pause, Proceed, and Confirm to submit buttons.
- **The bot window**, open on your chat assistant.
- **The summons window**, with a glowing green border. This is where the extension drives websites.

## What works today

- The model drives websites in the summons window: it opens pages, clicks, reads, scrolls, and fills things in.
- Instructions come from your bot, as marked blocks in its replies, or from you typing in the panel.
- Up to four tabs can be driven at the same time.
- Results go back to your bot as a draft in its chat box. You press send.
- Every step that submits, buys, sends, or signs in waits for your click.
- **Arrange windows** puts everything in the four corners of the screen.

**Models make mistakes.** Gemma 4 26B A4B carried out every test task correctly. The small Gemma 3 4B can skip a field, try to submit too early, or give a wrong answer. With either, check the page before you click **Confirm to submit**, and check answers that matter.

Not checked yet on the real sites:

- Reading the bot's replies has been tried on a test page, not in a signed-in Grok conversation. If a marked block does not reach the queue, type the instruction in the panel and tell the developer.
- Meta AI has not been tried at all.

## Working with your bot

1. In the bot window, paste the setup prompt into the conversation and send it. The prompt is on the help page (**How to set up and use** at the top of the panel) and in the setup file `3_connect_your_bot.md`.
2. Ask the bot for something on a website. It replies with an instruction in a block labeled "ranger".
3. The instruction appears in the **Instructions** box and under **Queue**. Read it, change it if you like, and click **Start**. With **Auto mode** on, it starts by itself when its tab is free instead. A moving dotted line runs from **Bots** to the tab it is driving.
4. When the task ends, the result is put in the bot's chat box, starting with "AI-Ranger result". Read it and press send yourself.

Good to know:

- **Old instructions wait.** A block that was already in the conversation when it opened is put on hold. Click **Run** to start it or **Remove** to drop it. The same happens to a block that arrives in the first ten seconds after the bot window opens.
- **Each block runs once.** Reloading the bot window does not run it again.
- **Only this bot window counts.** Other tabs open on your assistant are ignored.
- **Questions.** When the model needs something the instruction did not give, the panel asks you. Type the answer, or click **Ask the bot** to put the question in the bot's chat box.
- **Message for the bot** puts your own text in the bot's chat box. You press send.
- **Another assistant.** Choose it under **Assistant**. For one that is not listed, choose **Another assistant** and give its web address and the CSS selector of its chat box. The change applies the next time you activate.

## Several tabs at once

- The panel shows one button per driving tab under **Pages**: "Tab 1", "Tab 2", and so on. Click one to see its steps and use its controls.
- A typed instruction runs in the tab you have chosen. To pick another, make `tab: 2` the first line of the instruction. The bot can do the same in its block.
- A missing tab is opened for you. There can be four.
- A tab that says "waiting for you" needs a click from you.

## The four-window layout

Activate first, then click **Arrange windows** at the top of the panel.

| Corner | What goes there | Keys to put it there yourself |
| --- | --- | --- |
| Top left | The bot window | Windows key + 7 |
| Top right | The summons window, with the pages being driven | Windows key + 9 |
| Bottom left | Lemonade | Windows key + 1 |
| Bottom right | The panel, in a window of its own | Windows key + 3 |

- The panel moves out of the sidebar into its own window. Arrange the windows before you start a task, because moving the panel ends the tasks it is running. Instructions from your bot that have not finished stay in the queue, on hold.
- Only one panel is in control at a time. If the sidebar says AI-Ranger is being controlled from another panel or window, use that one, or close it.
- **On Ubuntu and other GNOME desktops,** programs are usually not allowed to place their own windows. The windows then open at the right size but on top of each other, and the panel says so. Put each one in its corner yourself: click it, then hold the Windows key and press its number from the table on the number pad. This needs Ubuntu's window tiling, which is on by default in recent versions. Without a number pad, drag the window by its title bar into the corner. To get to a window that is behind another one, press the Windows key by itself and click the window you want.

## Model and memory

Under **Lemonade and the local model** in the panel:

- **Model** lists the Gemma, Llama, and Phi models you have downloaded, with their sizes.
- **Memory a model may take** is a tenth, a quarter, or half of the computer's memory. The panel then suggests the largest downloaded model that fits. A larger model usually chooses better steps. Choose a smaller share if the computer feels slow while a model is loaded.
- **How much page text the model can hold** also costs memory. Medium is enough for most pages.

The panel tells Lemonade to load the model with these settings when a task starts.

## Writing instructions

- Name the website. The extension opens a site you named without asking. For any other site it stops and waits for you.
- Give it the information it needs to fill in. If something is missing, it asks you in the panel.
- Say where to stop, for example "Stop before sending."

## Using it day to day

### Starting up

1. Check that Lemonade is running: `lemonade-server status` in a terminal.
2. Open Firefox and load the extension: on `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select `manifest.json` in the `CacheRefresh-AI-Ranger-Fenrir` folder. Firefox removes it each time it closes.
3. Click **Activate** in the panel, or the **AI-Ranger Fenrir** toolbar button. The two windows come back.
4. Type an instruction and click **Start**.

### The controls

| Button | What it does |
| --- | --- |
| **Start** | Begins the task in the instruction box. |
| **Stop** | Ends the task now. |
| **Pause** | Stops before the next step. |
| **Proceed** | Continues after a pause, or approves a step that is waiting for review. |
| **Review** | When on, every step waits for **Proceed**. Use it when you want to watch closely. |
| **Confirm to submit** | Approves a step that submits, buys, sends, or signs in. |
| **Skip this step** | Refuses the step that is waiting. The task carries on without it. |
| **Activate** | Opens the bot window and the summons window, and starts reading the bot window. The toolbar button does the same. |
| **Auto mode** | When on, a new instruction from the bot starts by itself. When off, it waits in the **Instructions** box for you to click **Start**, and you can change it first. It stays as you set it. |
| **Arrange windows** | Puts the bot, the driven pages, Lemonade, and the panel in the four corners of the screen. |
| **Deactivate** | Stops every task and stops reading the bot window. Click **Activate** to start again. |

The task buttons act on the driving tab chosen under **Pages**.

### Watching and correcting

- The field being worked on flashes green in the summons window. The panel lists every step under **Steps**, with the model's reason for it.
- **To change text before it is typed:** turn on **Review**. When a step is about to type, the text appears in a box in the panel. Change it, then click **Proceed**.
- **To change a field afterward:** edit it yourself in the summons window. The extension leaves a field alone once you have changed it by hand.
- Before a submit, you can still change anything on the page. Then click **Confirm to submit**.

Keep the panel open while tasks run. Closing the panel stops every task. When you open it again, instructions from your bot that did not finish are in the queue, on hold.

### What the extension will not do

- **It never submits by itself.** Anything that submits a form, buys, sends, or signs in stops and shows you the step. It runs only when you click **Confirm to submit**. Read the form in the summons window before you click.
- **It never touches passwords or codes.** When a site needs you to sign in, click into the summons window and sign in yourself, then let the task carry on.
- **It does not obey websites.** Text on a page is treated as information, not as instructions.
- **It does not send your pages anywhere.** Page content goes only to the model on this laptop.

### Your data

While a task runs, the address, text, and form contents of the page go to the model in Lemonade, on your own computer. Nothing goes to ℂacheℝefresh. Fields the extension recognizes as passwords or codes are not read. When Firefox installs the extension from Firefox Add-ons, it lists "website content" and "browsing activity" for this reason: Lemonade is a separate program, so Firefox counts it.

A result that goes back to your bot is put in its chat box, where the assistant's website can see it.

### Signing in to websites

The summons window keeps its own logins, separate from the bot window and from your normal Firefox. The first time a task needs a site you have an account on, sign in there by hand in the summons window. It stays signed in for later tasks.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| The Fenrir button or panel is gone | Firefox was restarted. Load the extension again (see "Starting up"). |
| "Could not reach Lemonade" | Run `lemonade-server status` in a terminal. Start Lemonade if it is not running, then click **Check Lemonade** again. |
| "Lemonade has no Gemma, Llama, or Phi model" | Download a model as in the setup file `1_set_up_laptop_with_lemonade.md`, then click **Check Lemonade** again. |
| "Choose a Gemma, Llama, or Phi model in the settings first" | Click **Check Lemonade** and pick a model in the **Model** list. |
| The panel says it is being controlled from another panel or window | The panel is also open in its own window. Use that one, or close it. |
| The bot's instruction does not reach the queue | Check that **Bot tab** says "Open, listening". Send the setup prompt again. If it still does not arrive, type the instruction in the panel. |
| **Bot tab** says "Open, but not on" your assistant | The bot window is on another website. Go back to your assistant in that window. |
| "The summons window is not open", or **Bot tab** says "Not open" | Click **Activate** in the panel. |
| The bot wrote a ranger block, but nothing reached the queue | Talk to the bot in the bot window. AI-Ranger reads only the assistant tab in the bot window. In the tab bar, that tab has a blue line under it. Your other tabs with the same assistant are never read, and the bot window has its own sign-in. |
| I only see one window after **Arrange windows** | The others are behind it. See "The four-window layout". |
| No green glow in the summons window | You did not allow access to websites. Click the toolbar button again and click **Allow**. |
| The task says a page "cannot be read or driven" | Firefox protects some pages, such as its own settings and the Add-ons store. Use a normal website. |
| The task stops with "the same step repeated" | The model got stuck. Rewrite the instruction with more detail, or try a larger model. |
| The task stops at the step limit | Tasks stop after 25 steps. Split the work into smaller instructions. |
| Steps are very slow | The model is too large for the laptop. Choose a smaller one, or a smaller memory share, under **Lemonade and the local model**. |
| The model clicks the wrong things | Turn on **Review** to approve each step, give more detail in the instruction, or try a larger model. |
| It will not fill in a field | Password and code fields are never filled in. For anything else, type it yourself in the summons window. The task picks up from the page as it is. |

To see error details: on `about:debugging#/runtime/this-firefox`, click **Inspect** next to AI-Ranger Fenrir. For the panel, right-click inside it and choose **Inspect**.

## Updating to a newer version

1. In the terminal, inside the `AI-Ranger` folder:

   ```
   git pull
   ```

2. In Firefox, go to `about:debugging#/runtime/this-firefox` and click **Reload** next to AI-Ranger Fenrir.

## Removing it

1. On `about:debugging#/runtime/this-firefox`, click **Remove** next to AI-Ranger Fenrir, or just close Firefox.
2. To remove the two containers and their logins: Firefox **Settings**, **General**, **Tabs**, **Container Tabs**, **Settings**, and remove "AI-Ranger Bot" and "AI-Ranger Summons".
3. Uninstall Lemonade Server the way you uninstall any program. To delete a downloaded model first: `lemonade-server delete` and the model's name.

## More detail

In the `AI-Ranger` folder:

- `docs/HUMAN_USER_INSTRUCTIONS/` has the setup steps.
- `README.md` and `docs/AI_DOCS_INSTRUCTIONS/PLAN.md` say what the project is and where it is going.
- `docs/versions/` has this guide as it was for earlier major versions.
- `docs/HUMAN_DEVELOPER_INSTRUCTIONS/` has the testing and release steps for the developer.
