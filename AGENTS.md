# AGENTS.md

Conventions for agents working in this repository. Read this before creating or changing files.

## Branching

The rules are recorded in [docs/github-setup/branch-rules.json](docs/github-setup/branch-rules.json).

- There is no `main` branch. `sanctuary` is the only long-lived production branch and the default branch.
- Development branches (`development` or `development/<name>`) are created off `sanctuary`.
- `feature/*` and `bugfix/*` branches are created off a development branch, never directly off `sanctuary`.
- Feature and bugfix pull requests target their development branch. Development pull requests target `sanctuary`.
- Agents may only create branches and open pull requests. Never merge, and never push directly to `sanctuary` or any development branch. The owner reviews and merges manually.
- Release tags use the form `v#.#.#` and are created only by the owner. Never create, move, or delete tags.
- Do not change `LICENSE` unless the owner decides to.

## Repository layout

- README and documentation live at the repo root and in `docs/`.
- `docs/handoffs/` holds handoffs between agents. See "Agent handoffs" below.
- `SETUP_INSTRUCTIONS_FOR_NEW_LAPTOP.md` is the user's guide to installing and using the system. See "Keep the setup guide current" below.
- `HUMAN_DEVELOPER_INSTRUCTIONS/` holds the steps the owner performs by hand. Keep these files current when a change affects installing, testing, merging, releasing, or listing the extension.
- `CacheRefresh-AI-Ranger-Fenrir/` is the Firefox extension (Fenrir). It is plain JavaScript, HTML, and CSS with no build step. Its unit tests are in `tests/` and run with `node --test` from that folder.
- `.github/workflows/qa.yml` runs the unit tests, the linter, and a package build on every pull request.
- A future Chrome extension will live in its own subfolder.

## Keep the setup guide current

[SETUP_INSTRUCTIONS_FOR_NEW_LAPTOP.md](SETUP_INSTRUCTIONS_FOR_NEW_LAPTOP.md) must always describe the extension as it is built right now. Update it as part of the work, not afterward.

- Every time you build or change something, check whether the guide is still true. If it is not, fix it in the same commit as the change.
- This covers anything a user would notice: setup steps, what Activate does, the panel's buttons and messages, permissions Firefox asks for, error messages in the troubleshooting table, limits such as the step limit, and the "What works today" and "Not built yet" lists.
- When a phase is finished, read the whole guide once more against the finished build before you report the phase as done.
- Write it for a person who has never seen the code: plain words, numbered steps, exact button names and messages as they appear on screen.
- Say in your report whether the guide changed, and what changed.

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
- Default: Google Gemma 3. Fallbacks: Meta Llama or Microsoft Phi.
- Never use Chinese models such as Qwen or DeepSeek, even if Lemonade lists them as defaults.

## White-labeling

- Do not put any personal bot names in this repo. Use the placeholder role names: "main bot", "lead engineer of division bot", and "webrunner bot".
- The project should work for anyone. When a user is signed into their assistant, it uses their own bots.

## Secrets and private information

- Never commit secrets, passwords, tokens, keys, or `.env` files.
- Never commit anything describing the owner's network topology.
- Do not list the owner's computer hardware. The only hardware in this repo is the suggested minimum in [docs/PLAN.md](docs/PLAN.md).

## Build stage

Phases 1 to 5 are built. Build later extension work only when the owner hands it off, for example through a handoff in [docs/handoffs/](docs/handoffs/). Build only the phase the handoff describes. See [docs/PLAN.md](docs/PLAN.md) for the phases and where each one stands.

## Agent handoffs (Grok and Claude)

The owner may have the Grok lead engineer plan a piece of work and have Claude Code build it. Handoffs make that split clear to both.

- A handoff is a written brief from the Grok lead engineer to Claude Code: "here is what I was going to do; Claude, do it." It lives in [docs/handoffs/](docs/handoffs/) and is named `NNNN-short-name.md`. See [docs/handoffs/README.md](docs/handoffs/README.md).
- The Grok lead engineer writes the handoff on a `feature/` or `bugfix/` branch created off a development branch.
- Claude Code builds the work on that same branch, following the handoff, this file, and [docs/github-setup/branch-rules.json](docs/github-setup/branch-rules.json).
- Claude Code then records what it did, how it checked the work, and any deviations in the "Claude report" section at the bottom of the handoff, and pushes to the same branch.
- A pull request from the feature branch into its development branch is then opened for the owner to review and merge manually.
- A handoff covers only the work it describes. Later phases need their own handoff or the owner's go-ahead.
- If a handoff and this file disagree, this file wins, and the disagreement is recorded in the Claude report.
- Claude Code reads [CLAUDE.md](CLAUDE.md), which points here and to the active handoff.
