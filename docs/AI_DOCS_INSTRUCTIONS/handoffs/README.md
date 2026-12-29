# Handoffs

A handoff is a written brief from the Grok lead engineer to Claude Code. It says what the lead engineer was going to build, so Claude Code can build it instead. Each handoff is self-contained: it names the branch, the goal, what is in and out of scope, the working rules, and the acceptance criteria.

## File naming

Handoffs live in this folder and are named `NNNN-short-name.md`, where `NNNN` is a four-digit number that goes up by one for each new handoff, for example `0001-phase-1-extension-skeleton.md`.

## Lifecycle

1. The Grok lead engineer writes the handoff on a `feature/` (or `bugfix/`) branch created off a development branch.
2. Claude Code builds the work described in the handoff on that same branch.
3. Claude Code records what it did, how it checked the work, and any deviations from the handoff in the "Claude report" section at the bottom of the handoff file, then commits and pushes to the same branch.
4. A pull request from the feature branch into its development branch is opened for the owner to review and merge manually.

## Rules

- Work only on the branch named in the handoff. Never push to `sanctuary` or any development branch, never merge, and never create, move, or delete tags.
- Follow [AGENTS.md](../../../AGENTS.md) and [branch-rules.json](../../HUMAN_SYSOPS_INSTRUCTIONS/github-setup/branch-rules.json). If a handoff and AGENTS.md disagree, AGENTS.md wins, and the disagreement goes in the Claude report.
- A handoff covers only the work it describes. Do not start later phases from it.
