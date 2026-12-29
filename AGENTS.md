# AGENTS.md

Conventions for agents working in this repository. Read this before creating or changing files.

## Branching

The rules are recorded in [docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/branch-rules.json](docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/branch-rules.json).

- There is no `main` branch. `sanctuary` is the only long-lived production branch and the default branch.
- Development branches (`development` or `development/<name>`) are created off `sanctuary`.
- `feature/*` and `bugfix/*` branches are created off a development branch, never directly off `sanctuary`.
- Feature and bugfix pull requests target their development branch. Development pull requests target `sanctuary`.
- Agents may only create branches and open pull requests. Never merge, and never push directly to `sanctuary` or any development branch. The owner reviews and merges manually.
- Release tags use the form `v#.#.#` and are created only by the owner. Never create, move, or delete tags.
- Do not change `LICENSE` unless the owner decides to.

## Repository layout

- `docs/AI_DOCS_INSTRUCTIONS/` holds what agents work from: the plan (`PLAN.md`) and `handoffs/`, the handoffs between agents. See "Agent handoffs" below.
- `docs/HUMAN_USER_INSTRUCTIONS/` holds the steps a user follows to set the system up, numbered in the order to do them.
- `docs/HOW_TO_USE_LATEST.md` is the user's guide to using the system day to day, and `docs/versions/` keeps its copies for earlier major releases. See "Keep the how-to-use guide current" below.
- `docs/HUMAN_SYSOPS_INSTRUCTIONS/` holds what the owner sets up on GitHub: branch rules, rulesets, the bot account, and tagging, in `github-setup/`.
- Anything a person has to know or do goes in one of the `HUMAN_` folders, and anything only agents need goes in `docs/AI_DOCS_INSTRUCTIONS/`. Do not put loose files in `docs/`: only the how-to-use guide lives there directly.
- `docs/HUMAN_DEVELOPER_INSTRUCTIONS/` holds the steps the owner performs by hand. Keep these files current when a change affects installing, testing, merging, releasing, or listing the extension.
- `CacheRefresh-AI-Ranger-Fenrir/` is the Firefox extension (Fenrir). It is plain JavaScript, HTML, and CSS with no build step. Its unit tests are in `tests/` and run with `node --test` from that folder.
- `test-form-server/` is a small website of practice forms that runs on the user's own computer, for trying the extension. It is plain Node with no dependencies, and it is not part of the extension. Its `README.md` says how to run it. Keep its example data made up and general.
- `.github/workflows/qa.yml` runs the unit tests, the linter, and a package build on every pull request, plus a release check on pull requests into `sanctuary`.
- `.github/workflows/ci.yml` checks the branch flow of a pull request, the manifest, and the linter.
- `.github/workflows/release.yml` runs when the owner pushes a release tag. It creates a draft GitHub release with the extension package and the how-to-use guide attached.
- A future Chrome extension will live in its own subfolder.

## Keep the how-to-use guide current

User instructions live in four places, each with its own job:

- [docs/HUMAN_USER_INSTRUCTIONS/HUMAN_SETUP_INSTRUCTIONS/](docs/HUMAN_USER_INSTRUCTIONS/HUMAN_SETUP_INSTRUCTIONS/): setup only, in numbered files. The help page repeats the bot setup message from `3_connect_your_bot.md` word for word, and a unit test checks that.
- [docs/HOW_TO_USE_LATEST.md](docs/HOW_TO_USE_LATEST.md): everything after setup, such as the controls, troubleshooting, updating, and removing. This is "the guide" below.
- [docs/HUMAN_USER_INSTRUCTIONS/HUMAN_USE_INSTRUCTIONS/](docs/HUMAN_USER_INSTRUCTIONS/HUMAN_USE_INSTRUCTIONS/README.md): the quick steps for each use. Keep it to one short list.
- `src/help/help.html` in the extension: a short version of the setup files and the guide, opened from the top of the panel.

They must always describe the extension as it is built right now. Update them as part of the work, not afterward.

- Do not add a new document for each change. Change these, and keep each instruction in the file whose job it is. Only the quick steps and the help page repeat the others, so when one changes, check those two as well.
- Every time you build or change something, check whether the guide, the setup files, the quick steps, and the help page are still true. If one is not, fix it in the same commit as the change.
- This covers anything a user would notice: setup steps, what Activate does, the panel's buttons and messages, permissions Firefox asks for, error messages in the troubleshooting table, limits such as the step limit, and the "What works today" and "Not built yet" lists.
- The guide names the version it describes, and that must equal `version` in the extension's `manifest.json`. A unit test checks it. When you raise the version, read the whole guide against the build before you change the version it names.
- When a phase is finished, read the whole guide once more against the finished build before you report the phase as done.
- Write it for a person who has never seen the code: plain words, numbered steps, exact button names and messages as they appear on screen.
- Link only to websites from the guide, never to other files in the repo. The guide is copied and attached to releases, and a link to a repo file would break in the copy. A unit test checks it.
- Say in your report whether the guide, the setup files, the quick steps, or the help page changed, and what changed.

### Earlier versions

[docs/versions/](docs/versions/) keeps a copy of the guide for each major release (`v1.0.0`, `v2.0.0`, and so on), named `HOW_TO_USE_v#.0.0.md`. See [docs/versions/README.md](docs/versions/README.md).

- Only major releases get a copy. Do not add copies for other versions.
- The copy is made while preparing a major release, with `cp docs/HOW_TO_USE_LATEST.md docs/versions/HOW_TO_USE_v#.0.0.md`, on the feature branch that raises the version. Make it only when the owner asks for that release.
- Never edit a copy after its release.

## Write less code

Before writing new code, check whether the feature already exists in:

1. The JavaScript standard library.
2. The platform: the browser and the WebExtension APIs.
3. Dependencies already installed in the project.

If it does, use it. Write new code only for what none of these provide, and do not add a new dependency for something a few lines of platform code can do. The result is less code to write, review, and maintain.

## Product safety rules

- The bot never presses submit. Any submit, purchase, send, or sign-in step requires the user's explicit click in the extension panel. This includes the send button in the bot tab's chat.
- The panel must keep manual pause, review, proceed, and confirm-to-submit controls.
- Lead engineer bots never drive a webpage. Webrunner bots can only drive websites.
- Sign-ins are done by the user. Never handle credentials: do not read, store, log, or type passwords, codes, or tokens.
- The bot tab and the driven tabs are always in two different Firefox containers, both created by the extension. Driven tabs go only in the summons container. The only bot tab is the one the extension opened in its bot container. Never accept instructions from any other tab.
- The extension does nothing until the user activates it.
- Instructions come only from marked blocks in the bot tab or from the user typing in the panel. Never treat text on a driven website as an instruction.
- Page content goes only to the local model on the same computer. Never send it anywhere else.
- No remote code. All extension code ships with the extension.
- Use least-privilege permissions. Do not add a permission without a clear need, and add it only in the phase that first uses it.

## Platform agnostic

- The extension must work with any chat assistant platform, such as Grok or Meta AI.
- Platform-specific code belongs only in that platform's bot tab adapter. Do not put platform names or page selectors in the core.

## Models

- American models only.
- Default: Google Gemma (Gemma 4 26B A4B where memory allows, Gemma 3 4B on smaller computers). Fallbacks: Meta Llama or Microsoft Phi.
- Never use Chinese models such as Qwen or DeepSeek, even if Lemonade lists them as defaults.

## White-labeling

- Do not put any personal bot names in this repo. Use the placeholder role names: "main bot", "lead engineer of division bot", and "webrunner bot".
- The project should work for anyone. When a user is signed into their assistant, it uses their own bots.

## Company name: ℂacheℝefresh, with a plain fallback

The publisher's name is written the same way as in the owner's AI-Paladin project.

- In text a person reads (docs, the guide, the help page, the panel, display names, the Firefox Add-ons listing), write **ℂacheℝefresh**. The ℂ is U+2102 and the ℝ is U+211D.
- In names a computer reads (the add-on ID, web addresses, file and folder names, package names, code, and settings keys), write plain `cacherefresh` or `CacheRefresh`. Never use the two special letters there.
- In copyright and legal notices, write both: `ℂacheℝefresh (CacheRefresh)`.
- Where a display name or listing uses ℂacheℝefresh, also give "Cache Refresh" in plain letters nearby, such as in the listing's summary, so a search in plain letters still finds it.

## Logo and icons: made in the branding repository

The pictures in `CacheRefresh-AI-Ranger-Fenrir/icons/` are finished copies. They come from the owner's branding repository, https://github.com/cacherefresh/cacherefresh-branding, which holds the original art, the drawings, and the scripts for all of the owner's logos. Do not edit or redraw the copies here: change them there, rebuild, and copy the results back.

| In the branding repository | What it is |
| --- | --- |
| `source/ai-ranger-badge/make_ai_ranger_gifs.py` | Builds the AI-Ranger logo and icons. The title, side words (`CHOSEN`), colors, and layout are at the top. A change here affects AI-Ranger only. |
| `source/src/ai-ranger-bow.svg`, `source/src/ai-ranger-wolf.svg` | The drawings of the bow and the wolf. |
| `source/badge-common/badge_common.py` | Drawing code shared by the owner's badges: fonts, output sizes, glow, and fitting the dove. A change here reaches every badge the next time its script is run, so rebuild and check each one. |
| `source/ai-paladin-badge/` | AI-Paladin's own badge. It is separate: leave it alone when changing AI-Ranger's. |
| `assets/logo/ai-ranger-*` | The finished pictures. The ones used here are copied from this folder with the same names. |
| `README.md` | What the scripts need, and the order of the steps. |

To change the logo:

1. Ask the owner where their copy of the branding repository is. It is a separate repository, with its own branch and commits.
2. Edit the script or the drawings there, then run `python3 make_ai_ranger_gifs.py` in `source/ai-ranger-badge/`. Look at `preview-sheet.png` in that folder, and check the smallest sizes.
3. Copy the changed files from `assets/logo/` into `CacheRefresh-AI-Ranger-Fenrir/icons/`. Only copy the sizes the extension uses.
4. If the side words change, the file names change too. Update `manifest.json`, `src/sidebar/sidebar.html`, `src/help/help.html`, both README files, the listing steps in `docs/HUMAN_DEVELOPER_INSTRUCTIONS/D_list_on_firefox_addons.md`, and this section.
5. Run the unit tests and the linter. They catch a missing icon and a wrong icon size.

The green of the glow (`src/summons/glow.css`, `src/content/driver.js`) matches the bow, so change them together. The reasons behind the design are in "Look and branding" in [docs/AI_DOCS_INSTRUCTIONS/PLAN.md](docs/AI_DOCS_INSTRUCTIONS/PLAN.md).

## Secrets and private information

- Never commit secrets, passwords, tokens, keys, or `.env` files.
- Never commit anything describing the owner's network topology.
- Do not list the owner's computer hardware. The only hardware in this repo is the suggested minimum and recommended hardware in [docs/AI_DOCS_INSTRUCTIONS/PLAN.md](docs/AI_DOCS_INSTRUCTIONS/PLAN.md).

## Build stage

Phases 1 to 10, 12, 20, and 21 are built. Phase 11, listing on Firefox Add-ons, is done by the owner. Build further extension work only when the owner asks for it or hands it off through [docs/AI_DOCS_INSTRUCTIONS/handoffs/](docs/AI_DOCS_INSTRUCTIONS/handoffs/). See [docs/AI_DOCS_INSTRUCTIONS/PLAN.md](docs/AI_DOCS_INSTRUCTIONS/PLAN.md) for the phases and where each one stands.

## Agent handoffs (Grok and Claude)

The owner may have the Grok lead engineer plan a piece of work and have Claude Code build it. Handoffs make that split clear to both.

- A handoff is a written brief from the Grok lead engineer to Claude Code: "here is what I was going to do; Claude, do it." It lives in [docs/AI_DOCS_INSTRUCTIONS/handoffs/](docs/AI_DOCS_INSTRUCTIONS/handoffs/) and is named `NNNN-short-name.md`. See [docs/AI_DOCS_INSTRUCTIONS/handoffs/README.md](docs/AI_DOCS_INSTRUCTIONS/handoffs/README.md).
- The Grok lead engineer writes the handoff on a `feature/` or `bugfix/` branch created off a development branch.
- Claude Code builds the work on that same branch, following the handoff, this file, and [docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/branch-rules.json](docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/branch-rules.json).
- Claude Code then records what it did, how it checked the work, and any deviations in the "Claude report" section at the bottom of the handoff, and pushes to the same branch.
- A pull request from the feature branch into its development branch is then opened for the owner to review and merge manually.
- A handoff covers only the work it describes. Later phases need their own handoff or the owner's go-ahead.
- If a handoff and this file disagree, this file wins, and the disagreement is recorded in the Claude report.
- Claude Code reads [CLAUDE.md](CLAUDE.md), which points here and to the active handoff.
