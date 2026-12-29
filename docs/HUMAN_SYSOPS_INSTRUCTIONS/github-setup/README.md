# GitHub setup, releases, and tagging

This folder records how the repository is protected on GitHub and how the human repository owner releases the Firefox extension. The release process is adapted from the AI-Paladin repository, which builds Python and editor packages. AI-Ranger builds one unsigned WebExtension zip.

- [branch-rules.json](branch-rules.json): the branch, tag, and bot rules.
- [rulesets/](rulesets/): GitHub ruleset files that the owner imports by hand.
- [.github/workflows/](../../../.github/workflows/): the CI and release workflows.

Committing ruleset files does not change GitHub settings. Only the owner creates or changes rulesets, GitHub Apps, and repository settings.

## Overview of the branch model

There is no `main` branch.

```text
feature/<name> or bugfix/<name>  ->  development  ->  sanctuary  ->  tag vX.Y.Z  ->  draft GitHub Release
```

| Branch | Created from | Pull requests target |
| --- | --- | --- |
| `sanctuary` | The only long-lived production branch and the default branch | Not applicable |
| `development` (or `development/<name>`) | `sanctuary` | `sanctuary` |
| `feature/<name>` | A development branch, never `sanctuary` | That development branch |
| `bugfix/<name>` | A development branch, never `sanctuary` | That development branch |

Use lowercase names with one slash, for example `feature/github-setup`.

The lead engineer of division bot (a grok bot generic lead engineer of repo) only creates branches and opens pull requests. The owner reviews and merges every pull request manually. Bots never push to `sanctuary` or a development branch, never merge, and never create, move, or delete release tags.

Claude Code builds and commits locally only and never pushes. The owner tests the result locally before anything is pushed.

AI-Ranger does not use the separate `release/vX.Y.Z` branches that AI-Paladin uses. Releases go from `development` to `sanctuary`.

## Rulesets

### What each ruleset protects

| File | Protects | Rules | Bypass |
| --- | --- | --- | --- |
| [rulesets/sanctuary.json](rulesets/sanctuary.json) | `sanctuary` | No deletion, no force pushes, no direct updates. Changes go through a pull request with one approving review. New commits dismiss stale approvals. Merge commits only. | Repository admin, for pull requests only |
| [rulesets/development.json](rulesets/development.json) | `development` and `development/<name>` | No deletion, no force pushes, no direct updates. Changes go through a pull request with one approving review. New commits dismiss stale approvals. Allows merge, squash, and rebase. | Repository admin, for pull requests only |
| [rulesets/tags.json](rulesets/tags.json) | Tags matching `v*` | Restricts creation, updates, deletion, and force updates. | Repository admin |
| [rulesets/tags-immutable.json](rulesets/tags-immutable.json) | Tags matching `v*` | Prevents every update, deletion, and force update after a tag exists. | None |

The branch rules and the immutable tag rule are based on AI-Paladin's rulesets. AI-Paladin uses one branch ruleset for several branches; here `sanctuary` and `development` have separate files so they can use different merge methods. `sanctuary` uses merge commits to keep a shared history with `development`.

Restricting updates means that only an actor on the bypass list can merge into these branches. The owner can approve a pull request opened by a bot. GitHub does not let people approve their own pull requests, so when the owner opens a pull request, the owner reviews it and uses the pull request bypass to merge it. The repository admin role is actor ID `5` in these files. Do not grant admin access to anyone else.

**Bots are never on a bypass list.** Leave every bot and GitHub App off all of them.

The two tag rulesets work together. `tags.json` lets only the repository admin create a `v*` tag. Because a bypass actor can get around every rule in that same ruleset, `tags-immutable.json` is a separate ruleset with no bypass. It stops everyone, including the owner, from moving or deleting a release tag.

If several rulesets apply to the same branch or tag, GitHub applies all of them.

### Importing the rulesets

1. Download each JSON file from this folder to your computer.
2. On GitHub, open the repository and go to **Settings**, then **Rules**, then **Rulesets**. In some layouts this is **Settings**, then **Rulesets**, then **Rulesets**.
3. Open **New ruleset** and choose **Import a ruleset**.
4. Select the JSON file, review the target, rules, and bypass list, set **Enforcement status** to **Active**, and click **Create**.
5. Repeat for all four files in `rulesets/`.

If the repository already has a combined branch ruleset imported from AI-Paladin (named "protect sanctuary", covering every branch except `feature/**` and `bugfix/**`), import the new files first. Then compare the old and new rules. To avoid a merge being blocked by the combined rules, disable or delete the old combined ruleset only after the new branch rulesets are active. The old combined ruleset also protects other branch names, so check those branches before disabling it. The existing "release branches are non deletable" ruleset is harmless and can stay.

AI-Paladin gives the repository admin an **Always** bypass on branches, which also allows direct pushes. The two branch files here limit that bypass to pull requests.

### Requiring CI before merging

These files do not require status checks yet, because GitHub lists a check only after it has run.

1. Merge the workflows and open a pull request so CI runs once.
2. Edit the `sanctuary` and `development` rulesets.
3. Turn on **Require status checks to pass** and add **Manifest and web-ext lint** and **QA**.

### Other repository settings

- Keep `sanctuary` as the default branch.
- In **Settings**, **General**, **Pull Requests**, leave **Automatically delete head branches** off. In AI-Paladin this setting once deleted `development` after a merge.
- Delete only merged `feature/` and `bugfix/` branches, by hand.
- In **Settings**, **Actions**, **General**, set the default workflow permissions to read-only, and leave **Allow GitHub Actions to create and approve pull requests** off.

## GitHub Actions

| Workflow | Runs when | What it does |
| --- | --- | --- |
| [CI](../../../.github/workflows/ci.yml) | A pull request is opened or updated against `development`, `development/**`, or `sanctuary` | Checks that the pull request follows the branch model, validates `CacheRefresh-AI-Ranger-Fenrir/manifest.json`, and runs `web-ext lint`. |
| [Release](../../../.github/workflows/release.yml) | A tag matching `v*.*.*` is pushed | Verifies the tag and builds an unsigned zip, then creates a draft GitHub Release. |

Manifest validation is in [validate-manifest.cjs](../../../.github/scripts/validate-manifest.cjs). It checks that the file is valid JSON, uses Manifest V3, has a name, and has a version in the form `X.Y.Z`. If the manifest does not exist yet, CI skips the extension checks and succeeds. Lint errors fail the run. Lint warnings are shown but do not fail it.

The release workflow uses the workflow file stored in the tagged commit. It must therefore be on `sanctuary` before the first release tag. Merging this setup into `development` and then into `sanctuary` through pull requests puts both workflows on both branches. Merging alone does not create a release.

Neither workflow signs the extension or publishes to addons.mozilla.org or the Chrome Web Store. Neither needs a stored secret. CI and the release build job have only `contents: read`. Only the final release job has `contents: write`, using the temporary `GITHUB_TOKEN`, to create the draft release and attach files.

The [QA](../../../.github/workflows/qa.yml) workflow is separate. It runs the unit tests, including the submit guard tests, and a package build on every pull request, plus a release check on pull requests into `sanctuary`.

### Run the checks locally

With Node.js 24 installed, from the repository root:

```bash
npm install --global --ignore-scripts web-ext@10.10.0
npx web-ext lint --source-dir CacheRefresh-AI-Ranger-Fenrir
```

## Bot account setup

The owner does this once for each repository. A grok bot generic lead engineer of repo gets its own GitHub App named `<repo>-lead-engineer` in lowercase, for example `ai-ranger-lead-engineer`. If that App already exists for this repository, review its settings instead of creating another one.

### Create the GitHub App

1. On GitHub, open your profile picture, then **Settings**, **Developer settings**, **GitHub Apps**, and **New GitHub App**.
2. Enter the name. Use the repository URL as the homepage URL.
3. Under **Webhook**, turn off **Active**.
4. Set the repository permissions below.

| Permission | Access | Why |
| --- | --- | --- |
| Contents | Read and write | Read code, create working branches, and push commits to those branches |
| Pull requests | Read and write | Open and update pull requests |
| Issues | Read and write | Open issues and apply labels |
| Metadata | Read-only | Required by GitHub |
| Workflows | No access by default | Give Read and write only if the owner wants the bot to edit files in `.github/workflows/`. Remove it afterward. |
| Administration | No access | The bot must not change repository settings or rulesets |
| Actions | No access | The owner starts and manages workflow runs |

5. Leave all other repository, organization, and account permissions at **No access**.
6. Under **Where can this GitHub App be installed?**, choose **Only on this account**.
7. Click **Create GitHub App**.

### Install and store the key

1. On the App page, choose **Install App**, then **Only select repositories**, and select only this repository.
2. Under the App's general settings, generate a private key. GitHub downloads a `.pem` file.
3. Store the private key as a secret in the assistant's vault, using its secure secret field. Never commit it to the repository, put it in an issue or pull request, or paste it into chat. Delete the downloaded copy once the vault has saved it.
4. Give the assistant the App ID and installation ID. These two numbers are not secret.
5. Have the bot commit as `<repo>-lead-engineer[bot]`, with the email `<id>+<repo>-lead-engineer[bot]@users.noreply.github.com`. The ID is the public numeric ID of that bot user.
6. In every ruleset, leave the bot off the bypass list. **App bypass: none.**

The bot must never print or store the short-lived tokens it creates from the key. If the key leaks, delete it on the App's settings page and generate a new one.

## Tagging and release instructions for humans

Only the human repository owner creates release tags. Tags are `vX.Y.Z`, where `X.Y.Z` is exactly the `version` in `CacheRefresh-AI-Ranger-Fenrir/manifest.json`. For example, version `0.1.0` is released as `v0.1.0`. Increase the patch number for fixes, the minor number for added features, and the major number for incompatible changes. Never reuse a version.

The commands below use `0.1.0` as an example. Replace it with your version.

### 1. Set the manifest version

1. Bring `development` up to date. If `sanctuary` has commits that `development` lacks, open a pull request from `sanctuary` into `development` and merge it first.
2. Create a feature branch from `development`, for example `feature/version-0-1-0`.
3. Edit `"version"` in `CacheRefresh-AI-Ranger-Fenrir/manifest.json`, and the version named in `docs/HOW_TO_USE_LATEST.md`. A major release also needs a copy of the guide in `docs/versions/` (see [docs/versions/README.md](../../versions/README.md)). For the first release, keep the existing version if it already has the version you want and has never been tagged.
4. The owner tests locally. Claude Code never pushes.
5. Push the branch, open a pull request into `development`, review it, and merge it.

### 2. Test and merge development into sanctuary

1. Check out `development` and load `CacheRefresh-AI-Ranger-Fenrir/manifest.json` in Firefox at `about:debugging#/runtime/this-firefox` with **Load Temporary Add-on**.
2. Test the extension. Confirm that the bot never presses submit: any submit, purchase, send, or sign-in step must wait for the user's explicit click.
3. Open a pull request with base `sanctuary` and compare `development`. Record the test results in it.
4. Wait for CI to pass, review the changes, and merge with **Create a merge commit**. Do not delete the `development` branch.

### 3. Create and push the annotated tag

Start with a clean working tree.

```bash
git switch sanctuary
git pull --ff-only origin
git fetch origin --tags
git tag --list "v*"
git show HEAD:CacheRefresh-AI-Ranger-Fenrir/manifest.json
```

Check that the commit is the one you merged, that the manifest version is correct, and that the tag does not already exist.

```bash
git tag -a v0.1.0 -m "Release v0.1.0"
git show v0.1.0 --no-patch
git push origin v0.1.0
```

Push only that one tag. Do not use `--tags` or force push.

### 4. What the release workflow produces

The **Release** workflow fails without creating a release unless all of these are true:

- The repository owner pushed the tag.
- The tag is annotated and has the form `vX.Y.Z`.
- The tagged commit is on `sanctuary`.
- The tag equals `v` plus the manifest version.
- The unit tests pass.
- `web-ext lint` reports no errors.

It then builds the extension with `web-ext build` and creates a **draft** GitHub Release containing:

- `cacherefresh-ai-ranger-fenrir-v0.1.0.zip`: the unsigned extension, with `manifest.json` at the top level of the zip.
- `HOW_TO_USE_v0.1.0.md`: the how-to-use guide for this version.
- `SHA256SUMS`: the SHA-256 checksums of the zip and the guide.
- Release notes generated from the changes since the previous release.

The workflow also keeps the files as a temporary workflow artifact for 7 days. The draft release is visible only to people with write access.

### 5. Verify and publish the draft

1. Open the **Actions** tab and confirm that **Release** succeeded.
2. Open **Releases** and find the draft. With the GitHub command line tool, download its files into an empty folder:

```bash
gh release download v0.1.0 --repo <owner>/<repo>
sha256sum --check SHA256SUMS
```

Replace `<owner>/<repo>` with this repository. On Windows PowerShell, compare the output of `Get-FileHash .\cacherefresh-ai-ranger-fenrir-v0.1.0.zip -Algorithm SHA256` with the value in `SHA256SUMS`.

3. Extract the zip into an empty folder and load its `manifest.json` as a temporary add-on in Firefox. Check the version and test it once more.
4. Confirm the tag points to the expected commit:

```bash
git ls-remote --tags origin v0.1.0 'v0.1.0^{}'
git rev-parse HEAD
```

The output line ending in `^{}` is the commit of an annotated tag.

5. If everything is correct, edit the draft on GitHub, add any release notes, and click **Publish release**. Publishing the GitHub Release makes this unsigned zip available on GitHub. It does not list the extension in any store.

### 6. Bring development up to date

Open a pull request from `sanctuary` into `development`, review it, and merge it with a merge commit.

### If something goes wrong

Never move, delete, or force push a release tag, and never reuse its version.

- **The workflow failed for a temporary reason**, such as a download error, and the commit is correct: open the failed run and choose **Re-run failed jobs**.
- **The draft release exists but a rerun cannot create it again**: review the existing draft. If its files are wrong, do not publish it.
- **The tag is on the wrong commit, the version is wrong, or the build has a bug**: do not publish the faulty draft, or edit a published faulty release to mark it as a pre-release and explain the problem. Open a `bugfix/<name>` branch from `development`, fix the problem, and set the manifest to the next patch version, for example `0.1.1`. Merge through `development` into `sanctuary` and tag `v0.1.1`.
- **The release notes are wrong but the zip is correct**: edit the text of the GitHub Release. Leave the tag alone.

## License

The current license is the one in [LICENSE](../../../LICENSE) at the repository root. The project is intended as non-commercial work under PolyForm Noncommercial 1.0.0. Only the owner decides when to change the license.
