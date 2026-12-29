# Bot setup prompt

Paste the text below into a conversation with your bot, once per conversation, in the bot window. It teaches the bot how to mark an instruction for AI-Ranger.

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

The same text is on the extension's help page: click **How to set up and use** at the top of the panel.

If your assistant does not show code blocks, tell the bot to put `[[RANGER]]` on the line before the instruction and `[[/RANGER]]` on the line after it. These markers are read only for an assistant whose "Bot replies" selector is set in the panel.
