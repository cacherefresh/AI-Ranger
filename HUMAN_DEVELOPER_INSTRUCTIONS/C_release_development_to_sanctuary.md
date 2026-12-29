# C. Test development, merge to sanctuary, and tag a release

Use this when `development` holds everything for the next release. There are three gates before a release:

1. The automated QA tests in GitHub Actions pass.
2. Your manual tests pass.
3. You merge to `sanctuary` and tag it.

## One-time setup: GitHub Actions QA tests

The QA workflow is set up once. After that it runs by itself on every pull request.

The workflow file is `.github/workflows/qa.yml`. It runs:

- The unit tests. They include a check that the how-to-use guide names the same version as `manifest.json`. They also include a check that `manifest.json` is valid, that its version is well formed, and that it asks only for the agreed permissions. The submit guard tests join them in phase 5.
- `web-ext lint` on the extension.
- `web-ext build`, to prove the extension packages cleanly.
- On pull requests into `sanctuary` only, a **Release check**: the version has not been released before, and a major release has its copy of the how-to-use guide (see step 1).

The CI workflow, `.github/workflows/ci.yml`, also runs on every pull request into a development branch or `sanctuary`. It checks that the pull request follows the branch model, that the manifest is valid, and that `web-ext lint` passes.

A third workflow, `.github/workflows/release.yml`, runs when you push a release tag. It is described in step 6.

Do these steps once, after the workflow file has been merged to `development`:

1. On GitHub, open **Settings**, then **Actions**, then **General**. Make sure Actions are allowed to run.
2. Open any pull request and confirm the **QA** and **Manifest and web-ext lint** checks appear and finish.
3. Open **Settings**, then **Rules**, then **Rulesets**. In the rules for `sanctuary` and for the development branches, turn on **Require status checks to pass** and add both checks. A check can only be chosen after it has run at least once, which is why step 2 comes first.

From then on, a pull request cannot merge until both pass.

## For each release

### 1. Choose the version

Versions use the form `#.#.#`, for example `0.1.0`. The tag is the same number with a `v` in front: `v0.1.0`.

A version number can never be reused on Firefox Add-ons, so each release needs a higher one.

The version is written in two places, and they must match:

- `version` in `CacheRefresh-AI-Ranger-Fenrir/manifest.json`.
- The line "This guide describes version ..." near the top of `docs/HOW_TO_USE_LATEST.md`.

Before changing them, read the how-to-use guide, the setup files in `docs/HUMAN_USER_INSTRUCTIONS/`, and the extension's help page against the build and correct anything that is out of date. It is the guide users get with this release.

**For a major release only** (`1.0.0`, `2.0.0`, and so on), also keep a copy of the guide in `docs/versions/`. Do this last, after the guide is final:

```
cp docs/HOW_TO_USE_LATEST.md docs/versions/HOW_TO_USE_v1.0.0.md
```

Other releases get no copy in the repo. Their guide is attached to the release on GitHub instead (step 6).

Make these changes through a feature branch and [B](B_merge_feature_to_development.md) before going on.

### 2. Test development by hand

```
git checkout development
git pull
```

Load the extension from this checkout and run the complete manual checklist in [A](A_install_and_test_firefox_extension.md). Every item must pass. Record the results.

If something fails, fix it through a `bugfix/*` branch and [B](B_merge_feature_to_development.md), then start this step again.

### 3. Open the pull request to sanctuary

```
gh pr create --base sanctuary --head development --title "Release v0.1.0"
```

Or on GitHub, open a new pull request with **base** `sanctuary` and **compare** `development`.

In the description, list what is in the release and paste your manual test results.

### 4. Check both gates

- [ ] The **QA** and **Manifest and web-ext lint** checks on the pull request are green.
- [ ] The **Release check** on the pull request is green. If it fails, its message says what to fix: a version that was already released, or a missing or out-of-date copy of the guide for a major release.
- [ ] Your manual test results are in the pull request, and every item passed.

### 5. Merge

Merge the pull request. Use a merge commit, not a squash, if the ruleset allows it. A merge commit keeps `development` and `sanctuary` on a shared history, so the next release does not show old changes again.

### 6. Tag the release

Tags are created only by you, on `sanctuary`, after the merge.

```
git checkout sanctuary
git pull
git tag -a v0.1.0 -m "Release v0.1.0"
git push origin v0.1.0
```

Check the tag before you push it. Release tags are protected and cannot be moved or deleted afterward.

Pushing the tag starts the **Release** workflow. It checks that you pushed the tag, that the tag is annotated and on `sanctuary`, and that it matches the manifest version. Then it runs the tests, builds the extension package, and creates a **draft** release on GitHub with the package (`.zip`), the how-to-use guide for this version (`HOW_TO_USE_v0.1.0.md`), and their checksums (`SHA256SUMS`). Open the **Actions** tab to watch it.

The release is not public until you check the draft under **Releases** and click **Publish release**. The steps are in [docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/README.md](../docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/README.md), under "Verify and publish the draft".

### 7. If the Release workflow failed

Read its error on the **Actions** tab, then follow "If something goes wrong" in [docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/README.md](../docs/HUMAN_SYSOPS_INSTRUCTIONS/github-setup/README.md).

### 8. Bring development up to date

```
git checkout development
git pull
git log --oneline development..sanctuary
```

If the last command prints commits, `sanctuary` has commits that `development` does not. Bring them over with a pull request from `sanctuary` to `development`.

### 9. Publish

To publish this release on Firefox Add-ons, continue with [D](D_list_on_firefox_addons.md).
