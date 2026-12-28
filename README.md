# AI-Ranger

AI-Ranger is a self-driving browser setup. A local model, served by AMD Lemonade Server, works with a browser extension to fill out and operate websites for you, while you stay in control of every submit, purchase, send, or sign-in step.

The first deliverable is **Fenrir**, a Firefox WebExtension (Manifest V3) in the [`CacheRefresh-AI-Ranger-Fenrir/`](CacheRefresh-AI-Ranger-Fenrir/) folder. A Chrome extension is planned later and will live in its own subfolder. The README and documentation live at the repo root.

> **Status: plan stage.** No extension code exists yet. Everything below describes the planned product. See [docs/PLAN.md](docs/PLAN.md) for the full plan.

## Features

- **Talk from your phone, act on your laptop.** You talk to your chat assistant (for example Grok) on your phone. On the laptop, AMD Lemonade Server and the Fenrir extension drive the browser.
- **2x2 quadrant layout.**
  1. Top left: the same assistant output, in the same Firefox container.
  2. Top right: the website being driven.
  3. Bottom left: Lemonade, visible so you can monitor it.
  4. Bottom right: reserved for a future monitoring panel that shows which pages are being run and which bot controls which page (usually just one), with a particle-beam effect from the list of bots to the page each one controls.
- **Separate container for the driven tab.** The driven website runs in its own Firefox Multi-Account Container, so its cookies and logins stay separate from your main browsing.
- **You approve every consequential step.** The extension panel gives you manual pause, review, proceed, and confirm-to-submit controls. The bot never presses submit. Any submit, purchase, send, or sign-in step waits for your explicit click.
- **Clear bot roles.** Lead engineer of division bots never drive a webpage. Webrunner bots only drive websites.
- **Local and private.** The model runs locally through Lemonade's OpenAI-compatible endpoint. No remote code is loaded, and the extension does not handle your credentials.
- **American models only.** Google Gemma 3 by default, with Meta Llama or Microsoft Phi as fallbacks.
- **Works for anyone.** When you are signed into your assistant, it uses your own bots.

### Screenshots

| View | Screenshot |
| --- | --- |
| 2x2 quadrant layout | ![2x2 quadrant layout](docs/images/placeholder-quadrant-layout.png) (screenshot coming soon) |
| Extension panel with pause, review, proceed, and confirm-to-submit | ![Extension panel](docs/images/placeholder-extension-panel.png) (screenshot coming soon) |
| Lemonade monitor quadrant | ![Lemonade monitor](docs/images/placeholder-lemonade.png) (screenshot coming soon) |
| Future monitoring panel with particle-beam effect | ![Monitoring panel](docs/images/placeholder-monitoring-panel.png) (screenshot coming soon) |

## Setup

These are planned steps for the finished product. They will be updated as the extension is built and tested.

1. **Install Firefox** (current release) on the laptop.
2. **Install the Firefox Multi-Account Containers extension** from Mozilla Add-ons, so the driven tab can run in its own container.
3. **Install AMD Lemonade Server** and start it so its local OpenAI-compatible endpoint is available.
4. **Pull a Google Gemma 3 model** in Lemonade. If Gemma 3 is not suitable, use a Meta Llama or Microsoft Phi model. Do not use Chinese models such as Qwen or DeepSeek, even if Lemonade lists them as defaults.
5. **Get this repository** and open `about:debugging#/runtime/this-firefox` in Firefox.
6. **Load the temporary extension**: choose "Load Temporary Add-on" and select the `manifest.json` inside [`CacheRefresh-AI-Ranger-Fenrir/`](CacheRefresh-AI-Ranger-Fenrir/). (Not available yet; the folder is a placeholder during the plan stage.)
7. **Arrange the windows** in the 2x2 layout: assistant output top left, driven website top right, Lemonade bottom left, monitoring panel bottom right (future).
8. **Sign in yourself** to any site that needs it. The extension never handles your passwords.

Recommended: run AI-Ranger under a dedicated local Windows user account on the laptop.

## Repository layout

```
AI-Ranger/
  README.md                          This file
  AGENTS.md                          Conventions for agents working in this repo
  LICENSE                            License
  docs/
    PLAN.md                          Full plan
    github-setup/
      branch-rules.json              Branch and tag rules
    images/                          Screenshots (placeholders for now)
  CacheRefresh-AI-Ranger-Fenrir/     Firefox extension (Fenrir)
  (future)                           Chrome extension, in its own subfolder
```

## Branching

See [docs/github-setup/branch-rules.json](docs/github-setup/branch-rules.json) and [AGENTS.md](AGENTS.md). `sanctuary` is the default and production branch. Development branches are created off `sanctuary`, and `feature/*` and `bugfix/*` branches are created off a development branch.

## License

See [LICENSE](LICENSE).
