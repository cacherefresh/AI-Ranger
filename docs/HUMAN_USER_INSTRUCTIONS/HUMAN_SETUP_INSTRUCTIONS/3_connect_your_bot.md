# 3. Connect your bot

Your chat assistant's bot can give AI-Ranger its instructions. You teach it how by pasting one message into the conversation.

Do [2_set_up_firefox_extension.md](2_set_up_firefox_extension.md) first. You need to be signed in to your assistant in the bot window.

## Step 1: Paste the setup message

1. Click into the chat box in the **bot window**.
2. Copy all of this text, paste it, and send it:

```text
You can ask my browser extension, AI-Ranger, to do things on websites for me.

When you want it to do something, put the instruction in a fenced code block with the language tag "ranger". For example, a block tagged ranger could contain: Go to example.com and tell me what the heading says.

Rules:
- One block is one task. Write it in plain language.
- Name the website, and include every detail the task needs, such as the text to fill in.
- Say where to stop, for example "Stop before sending." I approve every submit myself.
- To use a second browser tab at the same time, make "tab: 2" the first line of the block.
- Use a ranger block only when I ask for something to be done on a website. Do not repeat the example above.
- I will give you results as messages that start with "AI-Ranger result".
```

Do this once for each new conversation. The same text is on the extension's help page: click **How to set up and use** at the top of the panel.

## Step 2: Try it

1. Ask the bot: "Use AI-Ranger to go to example.com and tell me what the heading says."
2. The bot replies with a block labeled "ranger". The instruction appears in the **Instructions** box in the panel. Click **Start**. If you turn on **Auto mode**, the bot's instructions start by themselves.
3. When the task ends, the result is put in the bot's chat box. Read it, then press send yourself.

## If nothing reaches the queue

Reading the bot's replies has not been checked in a signed-in Grok conversation yet, so this step may not work. You can still type instructions in the panel yourself.

- Make sure you are talking to the bot in the **bot window**. AI-Ranger reads only the assistant tab in the bot window. In the tab bar, that tab has a blue line under it. Your other tabs with the same assistant are never read, and the bot window has its own sign-in.
- Check that **Bot tab** in the panel says "Open, listening". If it does not, click **Activate**.
- Look for the instruction in the queue marked "on hold", and click **Run**. Instructions that were already in the conversation when it opened wait for you.
- If your assistant does not show code blocks, tell the bot to put `[[RANGER]]` on the line before the instruction and `[[/RANGER]]` on the line after it. These markers are read only when you chose **Another assistant** in the panel and filled in **Bot replies**.

## Done when

- [ ] A bot instruction appeared under **Queue** and ran.
- [ ] The result appeared in the bot's chat box, and was not sent until you sent it.

Next: [how to use it day to day](../../HOW_TO_USE_LATEST.md), including what each button does and what to do if something goes wrong.
