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
- `CacheRefresh-AI-Ranger-Fenrir/` is the Firefox extension (Fenrir).
- A future Chrome extension will live in its own subfolder.

## Product safety rules

- The bot never presses submit. Any submit, purchase, send, or sign-in step requires the user's explicit click in the extension panel.
- The panel must keep manual pause, review, proceed, and confirm-to-submit controls.
- Lead engineer bots never drive a webpage. Webrunner bots can only drive websites.
- Sign-ins are done by the user. Never handle credentials: do not read, store, log, or type passwords, codes, or tokens.
- No remote code. All extension code ships with the extension.
- Use least-privilege permissions. Do not add a permission without a clear need.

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

## Plan stage

The plan is merged. Build extension work only when the owner hands it off, for example through a handoff in [docs/handoffs/](docs/handoffs/). Build only the phase the handoff describes. See [docs/PLAN.md](docs/PLAN.md).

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
