# Quick use steps

> Placeholder: this is the short version. It will grow as the extension is built. The full guide is [docs/HOW_TO_USE_LATEST.md](../../HOW_TO_USE_LATEST.md).

Do the [setup](../README.md) first. Then, each time you want to use AI-Ranger:

1. Check that Lemonade is running: `lemonade-server status` in a terminal.
2. Open Firefox and load the extension: on `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select `manifest.json` in the `CacheRefresh-AI-Ranger-Fenrir` folder. Firefox removes it each time it closes. If it is already in the list and you have a newer copy of the files, click **Reload** next to it instead.
3. Click **Activate** in the panel, or the **AI-Ranger Fenrir** button in the toolbar. If Firefox asks about access to websites, click **Allow**. The bot window and the glowing summons window open. Sign in to your bot in its window if it asks.
4. If you want to see everything at once, [put the windows in the four corners](#put-the-windows-in-the-four-corners).
5. Ask your bot for something on a website, or type it in the panel yourself. Name the website. For example: "Go to example.com and tell me what the heading says."
6. A bot instruction appears in the **Instructions** box. Change it if you like, then click **Start**. Turn on **Auto mode** if you want bot instructions to start by themselves. Watch the summons window. Keep the panel open, because closing it stops the task.
7. When a step submits, buys, sends, or signs in, it waits for you. Read the page, then click **Confirm to submit** to allow it or **Skip this step** to refuse it.
8. Click **Stop** to end the task at any time.

In each new conversation, first paste the setup message from [3_connect_your_bot.md](../HUMAN_SETUP_INSTRUCTIONS/3_connect_your_bot.md), so the bot knows how to mark instructions.

If a website needs a password or a code, type it yourself in the summons window.

To practice without touching a real website, use the practice forms in [test-form-server](../../../test-form-server/README.md).

## Put the windows in the four corners

Do this before you start a task.

1. Click **Arrange windows** in the panel. Lemonade opens in a window, and the panel moves into a window of its own.
2. If the windows are now in the four corners, you are done.
3. If you see only one window, the others are behind it. Ubuntu and other GNOME desktops do not let Firefox place its windows, so you do it yourself. Click a window, then hold the **Windows key** and press its number on the **number pad**:

| Window | Press | Corner |
| --- | --- | --- |
| Bot, such as Grok | Windows key + 7 | Top left |
| Summons (glowing) | Windows key + 9 | Top right |
| Lemonade | Windows key + 1 | Bottom left |
| Panel | Windows key + 3 | Bottom right |

The numbers sit on the number pad the same way the corners sit on the screen. Do not use the row of numbers above the letters: with the Windows key, those open the apps in the dock.

- **To get to a window that is behind another one,** press the Windows key by itself. All open windows are shown. Click the one you want.
- **If you have no number pad,** drag the window by its title bar into the corner of the screen and let go.
- **If the keys do nothing,** your desktop may not have Ubuntu's window tiling, which is on by default in recent versions. Drag the edges of the windows to size and place them.
