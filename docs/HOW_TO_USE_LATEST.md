# How to use AI-Ranger

This guide describes version **0.3.0**.

It takes a laptop with nothing installed to a working AI-Ranger: you type an instruction, and a model running on the laptop carries it out on a website while you approve every submit.

It takes about 30 minutes, most of it waiting for a model to download.

## What you are setting up

| Part | What it does |
| --- | --- |
| **Firefox** | The browser everything runs in. |
| **Lemonade Server** | Runs an AI model on this laptop. Nothing is sent to the internet. |
| **A model** (Google Gemma) | Decides the next step: where to click, what to type. |
| **Fenrir** | The Firefox extension in this repository. It reads the page, asks the model for one step, and does it. |

When it is running you will see three things:

- **The panel**, in the Firefox sidebar. You type instructions here and use the Pause, Proceed, and Confirm to submit buttons.
- **The bot window**, open on your chat assistant.
- **The summons window**, with a glowing orange border. This is where the extension drives websites.

## What works today

- You type an instruction in the panel, and the model carries it out in the summons window.
- Every step that submits, buys, sends, or signs in waits for your click.

Not built yet: the extension does not read instructions from your chat assistant. The bot window opens, but for now you copy the instruction into the panel yourself.

## Before you start

You need:

- A laptop with Windows or Linux. Suggested minimum: an AMD Ryzen AI processor, 32 GB of memory, and a graphics processor with 8 GB of memory. A smaller laptop can work with a smaller model, but more slowly.
- About 10 GB of free disk space.
- An internet connection for the downloads.

Recommended: create a separate user account on the laptop just for AI-Ranger and do everything below in that account. It keeps the browser that gets driven apart from your everyday one.

## Step 1: Install Firefox

1. Download Firefox from https://www.mozilla.org/firefox/ and install it.
2. Open it and check the version: menu, **Help**, **About Firefox**. It must be version 140 or later.

## Step 2: Install Lemonade Server

1. Go to https://lemonade-server.ai and follow the install instructions for your operating system.
2. Open a terminal (on Windows: PowerShell) and check that it is running:

   ```
   lemonade-server status
   ```

   If it says the server is not running, start Lemonade from your applications menu and run the command again.

## Step 3: Download a model

1. In the terminal, download Google Gemma 3:

   ```
   lemonade-server pull Gemma-3-4b-it-GGUF
   ```

   This is about 3.5 GB.

2. Check that it arrived:

   ```
   lemonade-server list --downloaded
   ```

Rules for models:

- Use Google Gemma. If Gemma does not work well on your laptop, use a Meta Llama or Microsoft Phi model.
- Do not use Qwen or DeepSeek models, even if Lemonade suggests them. The extension will not list them anyway.
- A larger Gemma model follows instructions better but needs more memory and is slower. Start with the one above.

## Step 4: Get the extension

1. Install Git from https://git-scm.com if the laptop does not have it.
2. In the terminal, go to the folder where you keep projects and run:

   ```
   git clone https://github.com/cacherefresh/AI-Ranger.git
   ```

   This creates an `AI-Ranger` folder. The extension is the `CacheRefresh-AI-Ranger-Fenrir` folder inside it.

## Step 5: Load the extension into Firefox

Fenrir is not in the Firefox Add-ons store yet, so you load it by hand.

1. In Firefox, type `about:debugging#/runtime/this-firefox` in the address bar and press Enter.
2. Click **Load Temporary Add-on**.
3. Go to the `AI-Ranger/CacheRefresh-AI-Ranger-Fenrir` folder and select the file `manifest.json`.

The AI-Ranger Fenrir panel opens in the sidebar, and a Fenrir button appears in the toolbar.

**Firefox removes a temporary add-on every time it closes.** After each restart of Firefox, do step 5 again. Your settings, your containers, and your sign-ins are kept.

## Step 6: Activate

1. Click the **AI-Ranger Fenrir** button in the toolbar.
2. Firefox asks whether the extension may access your data for all websites. Click **Allow**. The extension needs this to read and drive the pages in the summons window. It only ever touches tabs in that window.
3. Two new windows open:
   - The **bot window**, on your chat assistant.
   - The **summons window**, dark with a glowing orange border.
4. Put them side by side.
5. In the bot window, sign in to your assistant. You have to do this even if you are signed in elsewhere in Firefox, because this window keeps its own separate logins. You only do it once.

## Step 7: Connect the panel to Lemonade

1. In the panel, scroll down to **Local model**.
2. Click **Check Lemonade**.
3. It should say "Connected" and show your Gemma model in the **Model** list.

If it says it cannot reach Lemonade, see "If something goes wrong" below.

## Step 8: Your first task

1. In the panel, under **Instructions**, type:

   ```
   Go to example.com and tell me what the heading says.
   ```

2. Click **Start**.
3. Watch the summons window open the page. The steps appear in the panel under **Steps**, and the answer appears below them when the task ends.

Tips for writing instructions:

- Name the website. The extension opens a site you named without asking. For any other site it stops and waits for you.
- Give it the information it needs to fill in. If something is missing, it asks you in the panel.
- Say where to stop, for example "Stop before sending."

## Using it day to day

### Starting up

1. Open Firefox and load the extension (step 5).
2. Click the toolbar button to activate (step 6). The two windows come back.
3. Type an instruction and click **Start**.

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

Keep the panel open while a task runs. Closing the panel stops the task.

### What the extension will not do

- **It never submits by itself.** Anything that submits a form, buys, sends, or signs in stops and shows you the step. It runs only when you click **Confirm to submit**. Read the form in the summons window before you click.
- **It never touches passwords or codes.** When a site needs you to sign in, click into the summons window and sign in yourself, then let the task carry on.
- **It does not obey websites.** Text on a page is treated as information, not as instructions.
- **It does not send your pages anywhere.** Page content goes only to the model on this laptop.

### Signing in to websites

The summons window keeps its own logins, separate from the bot window and from your normal Firefox. The first time a task needs a site you have an account on, sign in there by hand in the summons window. It stays signed in for later tasks.

## If something goes wrong

| Problem | What to do |
| --- | --- |
| The Fenrir button or panel is gone | Firefox was restarted. Load the extension again (step 5). |
| "Could not reach Lemonade" | Run `lemonade-server status` in a terminal. Start Lemonade if it is not running, then click **Check Lemonade** again. |
| "Lemonade has no Gemma, Llama, or Phi model" | Download a model (step 3), then click **Check Lemonade** again. |
| "Choose a Gemma, Llama, or Phi model in the settings first" | Click **Check Lemonade** and pick a model in the **Model** list. |
| "The summons window is not open" | Click the toolbar button to activate. |
| No orange glow in the summons window | You did not allow access to websites. Click the toolbar button again and click **Allow**. |
| The task says a page "cannot be read or driven" | Firefox protects some pages, such as its own settings and the Add-ons store. Use a normal website. |
| The task stops with "the same step repeated" | The model got stuck. Rewrite the instruction with more detail, or try a larger model. |
| The task stops at the step limit | Tasks stop after 25 steps. Split the work into smaller instructions. |
| Steps are very slow | The model is too large for the laptop. Try a smaller one. |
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
3. Uninstall Lemonade Server the way you uninstall any program. To delete a downloaded model first: `lemonade-server delete Gemma-3-4b-it-GGUF`.

## More detail

In the `AI-Ranger` folder:

- `README.md` and `docs/PLAN.md` say what the project is and where it is going.
- `docs/versions/` has this guide as it was for earlier major versions.
- `HUMAN_DEVELOPER_INSTRUCTIONS/` has the testing and release steps for the developer.
