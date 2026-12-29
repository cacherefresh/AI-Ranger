# AI-Ranger

<p align="center"><img src="CacheRefresh-AI-Ranger-Fenrir/icons/ai-ranger-webdriver-foss-256.gif" width="200" alt="AI-Ranger: drives websites. A ℂacheℝefresh project."></p>

AI-Ranger is a self-driving browser setup. Your chat assistant's bot says what to do, a local model served by AMD Lemonade Server works out the steps, and a browser extension carries them out on a website, while you stay in control of every submit, purchase, send, or sign-in step.

The first deliverable is **Fenrir**, a Firefox WebExtension (Manifest V3) in the [`CacheRefresh-AI-Ranger-Fenrir/`](CacheRefresh-AI-Ranger-Fenrir/) folder. A Chrome extension is planned later and will live in its own subfolder.

> **Status: early build.** Every phase of the plan except the Firefox Add-ons listing is built. Fenrir reads marked instructions from the bot tab, drives up to four tabs with a local model, waits for your click on every submit, and can tile its windows in four quadrants. Reading replies on the real Grok and Meta AI sites has not been checked yet. See [docs/AI_DOCS_INSTRUCTIONS/PLAN.md](docs/AI_DOCS_INSTRUCTIONS/PLAN.md) for the full plan and where each phase stands.

## How it works

1. You click **Activate** in Firefox. The extension opens a **bot tab** on your chat assistant, in its own AI-Ranger Bot container, and a separate summons window for the websites it drives. You sign into your assistant yourself, the first time.
2. Your bot marks an instruction in its reply.
3. The extension reads the marked instruction and asks the local model on Lemonade Server for the next step.
4. The extension performs that step on the **driving tab**. Driven tabs live in the **AI-Ranger Summons** container, in their own window, apart from your bot tab.
5. Anything that submits, buys, sends, or signs in waits for your click.

The first version uses one bot tab and up to four driving tabs.

## Features

- **Works with your assistant.** AI-Ranger is platform agnostic. Grok is supported first, Meta AI next, and other assistants can be added with a small adapter.
- **Talk from your phone, act on your laptop.** You talk to your assistant, and Lemonade Server and the Fenrir extension drive the browser on the laptop.
- **Only marked instructions are acted on.** The bot wraps an instruction in a `ranger` block. Ordinary conversation is ignored, and text on the driven website is never treated as an instruction.
- **Idle until you activate it.** The extension does nothing until you click Activate. Then it brings up its bot tab and its summons window.
- **Two separate containers.** The bot tab is in the AI-Ranger Bot container and the driven websites are in the AI-Ranger Summons container. A driven website cannot see your assistant login or your main browsing.
- **Only its own bot tab counts.** If you have your assistant open in other tabs, the extension ignores them.
- **You can see what is being driven.** Driven tabs open in their own summons window, and each driven page has a glowing border and an "AI-RANGER SUMMONS" badge.
- **You approve every consequential step.** The extension panel gives you manual pause, review, proceed, and confirm-to-submit controls. The bot never presses submit.
- **Results go back as a draft.** The extension can write a result summary into your bot's chat box. You press send.
- **Clear bot roles.** Lead engineer of division bots never drive a webpage. Webrunner bots only drive websites.
- **Local and private.** The model runs locally through Lemonade's OpenAI-compatible endpoint. No remote code is loaded, and the extension does not handle your credentials.
- **American models only.** Google Gemma by default, with Meta Llama or Microsoft Phi as fallbacks.
- **Works for anyone.** When you are signed into your assistant, it uses your own bots.

Also built:

- **Several tabs driven at once.**
- **2x2 quadrant layout.** Bot tab top left, driving tab top right, Lemonade bottom left, and a control panel bottom right.
- **Control panel.** One place to see and interact with your bots, the Lemonade server, and the pages being driven. It shows which bot controls which page, with a particle-beam effect from the list of bots to the page each one controls.

Screenshots will be added later.

## Notes about future plans

AI-Ranger is the whole project. **Fenrir** is only its Firefox extension. Each program that drives something for AI-Ranger is a separate "summon" with its own name, and later ones do not have to be browser extensions.

| Summon | What it is | Status |
| --- | --- | --- |
| `ai-ranger-summon-fenrir` | Firefox extension | Being built |
| `ai-ranger-summon-<name>` | VS Code extension | Idea |
| `ai-ranger-summon-<name>` | Desktop app, such as a C++ app for Linux | Idea |

The planned Chrome extension would get its own name in the same way. The names of later summons are not chosen yet.

## Hardware

| | Minimum | Recommended |
| --- | --- | --- |
| Processor | A recent AMD Ryzen with built-in graphics | The same |
| Memory (RAM) | 32 GB | 64 GB or more |
| Model | Gemma 3 4B (about 3.5 GB). It works, but it makes mistakes. | Gemma 4 26B A4B (about 18 GB). In tests it carried out every task correctly, at about 4 seconds a step on built-in graphics. |
| Graphics | Built-in graphics | Built-in graphics. A graphics card with 8 GB of its own memory (VRAM) speeds up the small model, but the recommended model does not fit in it. |
| NPU | Not needed | Optional. Handy mostly for using less power, such as on battery, rather than for speed. |

The panel has a setting for how much of the computer's memory a model may take, and suggests the largest downloaded model within it.

The setup steps do not use the NPU. Lemonade needs its separate NPU engine, and a model made for it, before it can run a model there.

Windows and Linux are both supported.

## Setup

To set up what works today, start at [docs/HUMAN_USER_INSTRUCTIONS/](docs/HUMAN_USER_INSTRUCTIONS/README.md). For using it day to day, see [docs/HOW_TO_USE_LATEST.md](docs/HOW_TO_USE_LATEST.md). Guides for earlier major versions are in [docs/versions/](docs/versions/).

In short:

1. **Install Firefox** (current release).
2. **Install AMD Lemonade Server** and start it so its local OpenAI-compatible endpoint is available.
3. **Pull a Google Gemma model** in Lemonade. If Gemma is not suitable, use a Meta Llama or Microsoft Phi model. Do not use Chinese models such as Qwen or DeepSeek, even if Lemonade lists them as defaults.
4. **Install the Fenrir extension.** It needs Firefox 140 or later. Until it is listed on Firefox Add-ons, load it as a temporary add-on. See [docs/HUMAN_DEVELOPER_INSTRUCTIONS/A_install_and_test_firefox_extension.md](docs/HUMAN_DEVELOPER_INSTRUCTIONS/A_install_and_test_firefox_extension.md).
5. **Click Activate** on the Fenrir toolbar button. In the bot tab it opens, sign into your assistant yourself. This is needed once, because the bot tab is in its own container. The extension never handles your passwords.
6. **Teach your bot the instruction format** by pasting the [setup message](docs/HUMAN_USER_INSTRUCTIONS/HUMAN_SETUP_INSTRUCTIONS/3_connect_your_bot.md) into the conversation once.
7. **Give your bot a task.** The driven website appears in the summons window.

Recommended: run AI-Ranger under a dedicated local user account.

## Repository layout

```
AI-Ranger/
  README.md                          This file
  AGENTS.md                          Conventions for agents working in this repo
  CLAUDE.md                          Pointer to AGENTS.md for Claude Code
  LICENSE                            License
  docs/
    HOW_TO_USE_LATEST.md             Day-to-day use, for the current version
    versions/                        The how-to-use guide at each earlier major release
    HUMAN_USER_INSTRUCTIONS/         Start here to set up and use AI-Ranger
      HUMAN_SETUP_INSTRUCTIONS/      1. Laptop with Lemonade, 2. Firefox extension, 3. Your bot
      HUMAN_USE_INSTRUCTIONS/        Quick steps for each use
    HUMAN_DEVELOPER_INSTRUCTIONS/    Steps the human developer performs by hand
    HUMAN_SYSOPS_INSTRUCTIONS/
      github-setup/                  Branch rules, rulesets, bot account, tagging
    AI_DOCS_INSTRUCTIONS/            What agents work from
      PLAN.md                        Full plan
      handoffs/                      Briefs for work handed from one agent to another
  CacheRefresh-AI-Ranger-Fenrir/     Firefox extension (Fenrir)
  test-form-server/                  Practice forms on your own computer, for trying the extension
  (future)                           Chrome extension, in its own subfolder
```

## For the developer

The steps that a person has to do by hand are in [docs/HUMAN_DEVELOPER_INSTRUCTIONS/](docs/HUMAN_DEVELOPER_INSTRUCTIONS/):

- [A. Install and test the Firefox extension during development](docs/HUMAN_DEVELOPER_INSTRUCTIONS/A_install_and_test_firefox_extension.md)
- [B. Merge a feature branch to development](docs/HUMAN_DEVELOPER_INSTRUCTIONS/B_merge_feature_to_development.md)
- [C. Test development, merge to sanctuary, and tag a release](docs/HUMAN_DEVELOPER_INSTRUCTIONS/C_release_development_to_sanctuary.md)
- [D. List the extension on Firefox Add-ons](docs/HUMAN_DEVELOPER_INSTRUCTIONS/D_list_on_firefox_addons.md)

## Branching

`sanctuary` is the default and production branch. Development branches are created off `sanctuary`, and `feature/*` and `bugfix/*` branches are created off a development branch. The rules are recorded in [docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/branch-rules.json](docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/branch-rules.json) and summarized in [AGENTS.md](AGENTS.md).

## License

See [LICENSE](LICENSE).
