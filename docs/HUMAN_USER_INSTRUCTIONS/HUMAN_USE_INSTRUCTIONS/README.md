# Quick use steps

> Placeholder: this is the short version. It will grow as the extension is built. The full guide is [docs/HOW_TO_USE_LATEST.md](../../HOW_TO_USE_LATEST.md).

Do the [setup](../README.md) first. Then, each time you want to use AI-Ranger:

1. Check that Lemonade is running: `lemonade-server status` in a terminal.
2. Open Firefox and load the extension: on `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select `manifest.json` in the `CacheRefresh-AI-Ranger-Fenrir` folder. Firefox removes it each time it closes.
3. Click **Activate** in the panel, or the **AI-Ranger Fenrir** button in the toolbar. The bot window and the glowing summons window open. Click **Arrange windows** in the panel if you want them in the four corners of the screen.
4. Ask your bot for something on a website, or type it in the panel yourself. Name the website. For example: "Go to example.com and tell me what the heading says."
5. A bot instruction starts by itself. For a typed one, click **Start**. Watch the summons window. Keep the panel open, because closing it stops the task.
6. When a step submits, buys, sends, or signs in, it waits for you. Read the page, then click **Confirm to submit** to allow it or **Skip this step** to refuse it.
7. Click **Stop** to end the task at any time.

In each new conversation, first paste the setup message from [3_connect_your_bot.md](../HUMAN_SETUP_INSTRUCTIONS/3_connect_your_bot.md), so the bot knows how to mark instructions.

If a website needs a password or a code, type it yourself in the summons window.
