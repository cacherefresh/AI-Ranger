# C. Test development, merge to sanctuary, and tag a release

Use this when `development` holds everything for the next release. There are three gates before a release:

1. The automated QA tests in GitHub Actions pass.
2. Your manual tests pass.
3. You merge to `sanctuary` and tag it.

## One-time setup: GitHub Actions QA tests

The QA workflow is set up once. After that it runs by itself on every pull request.

The workflow file is `.github/workflows/qa.yml`. It runs:

- The unit tests. They include a check that `manifest.json` is valid, that its version is well formed, and that it asks only for the agreed permissions. The submit guard tests join them in phase 5.
- `web-ext lint` on the extension.
- `web-ext build`, to prove the extension packages cleanly.

Do these steps once, after the workflow file has been merged to `development`:

1. On GitHub, open **Settings**, then **Actions**, then **General**. Make sure Actions are allowed to run.
2. Open any pull request and confirm the **QA** check appears and finishes.
3. Open **Settings**, then **Rules**, then **Rulesets**. In the rules for `sanctuary` and for the development branches, turn on **Require status checks to pass** and add the **QA** check. A check can only be chosen after it has run at least once, which is why step 2 comes first.

From then on, a pull request cannot merge until QA passes.

## For each release

### 1. Choose the version

Versions use the form `#.#.#`, for example `0.1.0`. The tag is the same number with a `v` in front: `v0.1.0`.

The `version` in `CacheRefresh-AI-Ranger-Fenrir/manifest.json` must match. If it does not, fix it through a feature branch and [B](B_merge_feature_to_development.md) before going on. A version number can never be reused on Firefox Add-ons, so each release needs a higher one.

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

- [ ] The **QA** check on the pull request is green.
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

### 7. Optional: create a GitHub release

```
gh release create v0.1.0 --title "v0.1.0" --generate-notes
```

### 8. Bring development up to date

```
git checkout development
git pull
git log --oneline development..sanctuary
```

If the last command prints commits, `sanctuary` has commits that `development` does not. Bring them over with a pull request from `sanctuary` to `development`.

### 9. Publish

To publish this release on Firefox Add-ons, continue with [D](D_list_on_firefox_addons.md).
