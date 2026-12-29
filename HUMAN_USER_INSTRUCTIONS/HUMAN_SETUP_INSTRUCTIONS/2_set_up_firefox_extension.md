# 2. Set up the Firefox extension

Fenrir is the AI-Ranger extension for Firefox. It reads a page, asks the model on your laptop for one step, and does that step. Anything that submits waits for your click.

Do [1_set_up_laptop_with_lemonade.md](1_set_up_laptop_with_lemonade.md) first. The extension needs Lemonade running with a model.

## Step 1: Install Firefox

1. Download Firefox from https://www.mozilla.org/firefox/ and install it.
2. Open it and check the version: menu, **Help**, **About Firefox**. It must be version 140 or later.

## Step 2: Get the extension

1. Install Git from https://git-scm.com if the laptop does not have it.
2. In the terminal, go to the folder where you keep projects and run:

   ```
   git clone https://github.com/cacherefresh/AI-Ranger.git
   ```

   This creates an `AI-Ranger` folder. The extension is the `CacheRefresh-AI-Ranger-Fenrir` folder inside it.

## Step 3: Load the extension into Firefox

Fenrir is not in the Firefox Add-ons store yet, so you load it by hand.

1. In Firefox, type `about:debugging#/runtime/this-firefox` in the address bar and press Enter.
2. Click **Load Temporary Add-on**.
3. Go to the `AI-Ranger/CacheRefresh-AI-Ranger-Fenrir` folder and select the file `manifest.json`.

The AI-Ranger Fenrir panel opens in the sidebar, and a Fenrir button appears in the toolbar. For these instructions inside Firefox, click **How to set up and use** at the top of the panel.

**Firefox removes a temporary add-on every time it closes.** After each restart of Firefox, do this step again. Your settings and the two containers are kept, and so are your sign-ins for as long as each website remembers you.

## Step 4: Activate

1. Click the **AI-Ranger Fenrir** button in the toolbar.
2. Firefox asks whether the extension may access your data for all websites. Click **Allow**. The extension needs this to read and drive the pages in the summons window. It only drives tabs in that window.
3. Two new windows open:
   - The **bot window**, on your chat assistant.
   - The **summons window**, dark with a glowing orange border. This is where websites are driven.
4. Put them side by side.
5. In the bot window, sign in to your assistant yourself. You have to do this even if you are signed in elsewhere in Firefox, because this window keeps its own separate logins.

## Step 5: Connect the panel to Lemonade

1. In the panel, scroll down to **Lemonade and the local model**.
2. Click **Check Lemonade**.
3. It should say "Connected" and show your Gemma model in the **Model** list.

If it says "Could not reach Lemonade", run `lemonade-server status` in a terminal. Start Lemonade if it is not running, then click **Check Lemonade** again.

## Step 6: Try a first task

1. In the panel, under **Instructions**, type:

   ```
   Go to example.com and tell me what the heading says.
   ```

2. Click **Start**.
3. Watch the summons window open the page. The steps appear in the panel under **Steps**, and the answer appears below them when the task ends.

## Step 7: Connect your bot

1. In the panel, click **How to set up and use**. Copy the text under "Connect your bot".
2. In the bot window, paste it into the conversation and send it.
3. Ask the bot: "Use AI-Ranger to go to example.com and tell me what the heading says."
4. The instruction appears under **Queue** in the panel and runs. The result is put in the bot's chat box, and you press send.

Reading the bot's replies has not been checked in a signed-in Grok conversation yet. If nothing reaches the queue, the rest still works with typed instructions.

## Done when

- [ ] The panel shows **Bot tab** and **Summons window** as open.
- [ ] **Check Lemonade** says "Connected" and a model is chosen.
- [ ] The first task gave you an answer.

Next: [how to use it day to day](../../docs/HOW_TO_USE_LATEST.md), including what each button does and what to do if something goes wrong.
