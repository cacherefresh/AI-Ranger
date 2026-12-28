# B. Merge a feature branch to development

Use this when a `feature/*` or `bugfix/*` branch is ready. An agent may already have pushed the branch or opened the pull request. If so, skip those steps. Agents never merge. You review and merge.

The commands use `feature/my-change` as the example branch. Replace it with your branch name.

## 1. Review the branch locally

```
git checkout feature/my-change
git status
git log --oneline development..feature/my-change
git diff development...feature/my-change
```

Check that:

- [ ] The working tree is clean.
- [ ] The commits and the diff are what you expect.
- [ ] There are no secrets, passwords, tokens, keys, or `.env` files.
- [ ] There is nothing describing your network or your own computer hardware.
- [ ] There are no personal bot names.

## 2. Test it

If the branch was built from a handoff, read the "Claude report" at the bottom of the handoff file in `docs/handoffs/`. It lists what was done, how it was checked, and any open questions.

If the branch changes the extension, load it and run the manual checklist in [A](A_install_and_test_firefox_extension.md). A branch that only changes documents needs a read-through.

## 3. Push the branch

```
git push -u origin feature/my-change
```

## 4. Open the pull request

The pull request must target `development`, not `sanctuary`.

On GitHub: open the repository, click **Compare & pull request**, and set **base** to `development`.

Or with the GitHub command line tool:

```
gh pr create --base development --head feature/my-change --fill
```

In the description, say what changed and paste your test results from step 2.

## 5. Wait for the checks

Once the QA workflow exists (plan phase 2), it runs on every pull request. Wait for it to finish and read any failure. Do not merge with failing checks.

## 6. Merge

1. Read the **Files changed** tab one more time.
2. Click **Merge pull request**, using a merge method the ruleset allows.
3. Delete the feature branch on GitHub when offered.

## 7. Update your local copy

```
git checkout development
git pull
git branch -d feature/my-change
git fetch --prune
```

## If the branch is behind development

If GitHub reports conflicts, or `development` has moved on:

```
git checkout feature/my-change
git merge development
```

Fix any conflicts, commit, test again, and push.
