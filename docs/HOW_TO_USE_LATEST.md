# How to use AI-Ranger

This guide describes version **0.3.0**.

You type an instruction, and a model running on your laptop carries it out on a website while you approve every submit.

## Set it up first

Setup is in two files in the `HUMAN_USER_INSTRUCTIONS/HUMAN_SETUP_INSTRUCTIONS/` folder of the AI-Ranger repository. Do them once, in this order:

1. `1_set_up_laptop_with_lemonade.md`: Lemonade Server and a model.
2. `2_set_up_firefox_extension.md`: Firefox and the extension.

Both are also inside the extension: click **How to set up and use** at the top of the panel.

## What you see

When it is running you will see three things:

- **The panel**, in the Firefox sidebar. You type instructions here and use the Pause, Proceed, and Confirm to submit buttons.
- **The bot window**, open on your chat assistant.
- **The summons window**, with a glowing orange border. This is where the extension drives websites.

## What works today

- You type an instruction in the panel, and the model carries it out in the summons window.
- Every step that submits, buys, sends, or signs in waits for your click.

**The small model makes mistakes.** It can skip a field, try to submit too early, or give a wrong answer. Check the page before you click **Confirm to submit**, and check answers that matter.

Not built yet: the extension does not read instructions from your chat assistant. The bot window opens, but for now you copy the instruction into the panel yourself.

## Writing instructions

- Name the website. The extension opens a site you named without asking. For any other site it stops and waits for you.
- Give it the information it needs to fill in. If something is missing, it asks you in the panel.
- Say where to stop, for example "Stop before sending."

## Using it day to day

### Starting up

1. Check that Lemonade is running: `lemonade-server status` in a terminal.
2. Open Firefox and load the extension: on `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select `manifest.json` in the `CacheRefresh-AI-Ranger-Fenrir` folder. Firefox removes it each time it closes.
3. Click the **AI-Ranger Fenrir** toolbar button to activate. The two windows come back.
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

### Watching and correcting

- The field being worked on flashes orange in the summons window. The panel lists every step under **Steps**, with the model's reason for it.
- **To change text before it is typed:** turn on **Review**. When a step is about to type, the text appears in a box in the panel. Change it, then click **Proceed**.
- **To change a field afterward:** edit it yourself in the summons window. The extension leaves a field alone once you have changed it by hand.
- Before a submit, you can still change anything on the page. Then click **Confirm to submit**.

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
| The Fenrir button or panel is gone | Firefox was restarted. Load the extension again (see "Starting up"). |
| "Could not reach Lemonade" | Run `lemonade-server status` in a terminal. Start Lemonade if it is not running, then click **Check Lemonade** again. |
| "Lemonade has no Gemma, Llama, or Phi model" | Download a model with `lemonade-server pull Gemma-3-4b-it-GGUF`, then click **Check Lemonade** again. |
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

- `HUMAN_USER_INSTRUCTIONS/` has the setup steps.
- `README.md` and `docs/PLAN.md` say what the project is and where it is going.
- `docs/versions/` has this guide as it was for earlier major versions.
- `HUMAN_DEVELOPER_INSTRUCTIONS/` has the testing and release steps for the developer.
