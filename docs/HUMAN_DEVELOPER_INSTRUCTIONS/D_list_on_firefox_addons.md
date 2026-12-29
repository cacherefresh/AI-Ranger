# D. List the extension on Firefox Add-ons

Use this to publish Fenrir on Firefox Add-ons (addons.mozilla.org). There are two sections: the first listing, and updating a listed extension.

Always publish from a release tag made in [C](C_release_development_to_sanctuary.md).

Mozilla changes its submission pages and rules from time to time. If a screen differs from these steps, follow Mozilla's Extension Workshop: https://extensionworkshop.com/documentation/publish/

## Section 1: The first time

### 1. Create a developer account

1. Go to https://addons.mozilla.org/developers/ and sign in with a Mozilla account.
2. Turn on two-factor authentication for the account.

### 2. Decide the permanent details

These are hard or impossible to change later.

- [ ] **Add-on ID.** Set in `manifest.json` under `browser_specific_settings.gecko.id`. It is `ai-ranger-summon-fenrir@cacherefresh.com`, and it is permanent after the first submission.
- [ ] **Name and summary** for the listing.
- [ ] **License.** The listing asks for one. It should match the `LICENSE` file in the repository.

### 3. Check the manifest

Confirm `CacheRefresh-AI-Ranger-Fenrir/manifest.json` has:

- [ ] `manifest_version` 3.
- [ ] `version` matching the release tag.
- [ ] `browser_specific_settings.gecko.id`.
- [ ] `browser_specific_settings.gecko.data_collection_permissions` with `websiteContent` and `browsingActivity`. Mozilla requires this for new extensions, and Firefox shows it to the user at install. Mozilla counts data that is handled outside the browser, and Lemonade is a separate program, so `none` would be wrong even though nothing leaves the computer.
- [ ] Only the permissions the extension needs. Reviewers ask about broad ones.
- [ ] Icons.

### 4. Check the listing material

Everything to paste is ready in [firefox_addons_listing/](firefox_addons_listing/README.md): the name, summary, description, privacy policy, notes for the reviewer, and screenshots. Before submitting:

- [ ] Read all of it. It must be true of the version you are submitting, because it goes out under your name.
- [ ] Send a test message to the support address, `AIRanger.Support@cacherefresh.com`, and check that it arrives. The listing shows this address in public.
- [ ] The listing is marked as experimental. Untick that only when the owner decides it is ready.
- [ ] The summary has the words people search for: "AI-Ranger", "Fenrir", and "Cache Refresh" in plain letters. It is the same text as `description` in `manifest.json`.

**How people find it.** Firefox Add-ons search looks mainly at the name, summary, and description, and the name counts the most. Add-ons with more users rank higher, so a new add-on sits below the big ones for broad words such as "AI". The add-on ID and the homepage link are not searched, so "cacherefresh.com" finds the listing only if those words are in the summary or description. Mozilla describes its search here, though the live site may differ: https://mozilla.github.io/addons-server/topics/development/search.html

### 5. Build the package

```
git checkout v0.4.0
cd CacheRefresh-AI-Ranger-Fenrir
npx web-ext lint
npx web-ext build --ignore-files tests README.md
```

Use the tag of the release you are listing. The package is a `.zip` file in `web-ext-artifacts/`. The package attached to the GitHub release works too. Fix every lint error before continuing.

### 6. Submit

1. In the Developer Hub, choose **Submit a New Add-on**.
2. Choose **On this site**, so the extension is listed publicly.
3. Upload the `.zip` and wait for the automatic validation. Fix anything it reports.
4. When asked whether the code is minified, bundled, or machine-generated: answer no. Fenrir is plain JavaScript with no build step. If a bundler or compiler is ever added, answer yes and upload the source code with build steps.
5. Fill in each field from [firefox_addons_listing/](firefox_addons_listing/README.md), and upload the screenshots.
6. Paste the notes for the reviewer.
7. Submit.

### 7. Review

Mozilla reviews the submission. It checks every version automatically and says signing can take up to 24 hours, or longer if a person reviews it. A person may also review it at any time after it is listed. Watch the email address on the account. If a reviewer asks a question or rejects the version, answer in the Developer Hub or fix the issue and submit a new version with a higher version number.

### 8. After approval

- [ ] Install the extension from its public listing page in a clean Firefox profile and run the manual checklist in [A](A_install_and_test_firefox_extension.md).
- [ ] Search Firefox Add-ons for "AI-Ranger", "Fenrir", and "Cache Refresh", and note where the listing appears. If a search misses it, add that word to the summary.
- [ ] Add the listing link to the repository README (through a feature branch and [B](B_merge_feature_to_development.md)).

## Section 2: Updating the extension

### 1. Make the release

Follow [C](C_release_development_to_sanctuary.md). The new `version` in `manifest.json` must be higher than every version uploaded before, including rejected ones.

### 2. Build the package

```
git checkout v0.2.0
cd CacheRefresh-AI-Ranger-Fenrir
web-ext lint
web-ext build
```

### 3. Upload the new version

1. In the Developer Hub, open **My Add-ons** and select Fenrir.
2. Choose **Upload New Version**.
3. Upload the `.zip` and wait for validation.
4. Answer the source code question as in section 1.
5. Write the release notes. These are shown to users.
6. Update the notes for the reviewer if anything changed, especially new permissions.
7. Submit.

### 4. If the permissions changed

A new permission makes Firefox ask each user to approve the update, and the update stays switched off for that user until they do. Add permissions only when needed, and explain them in the release notes.

### 5. After approval

- [ ] Firefox updates installed copies by itself, usually within a day. To check sooner, open `about:addons`, click the gear, and choose **Check for Updates**.
- [ ] Confirm the new version number shows in `about:addons`.
- [ ] Run the manual checklist in [A](A_install_and_test_firefox_extension.md) on the updated copy.
- [ ] Update the listing's description, privacy policy, and screenshots if the release changed what users see or what data is used. Change the files in [firefox_addons_listing/](firefox_addons_listing/README.md) first. Keep "AI-Ranger", "Fenrir", and "Cache Refresh" in the summary.

### Optional: upload from the command line

After the first listing exists, `web-ext` can upload a new version. Create API credentials in the Developer Hub under **Manage API Keys**, keep them out of the repository, and run:

```
web-ext sign --channel=listed --api-key="$AMO_JWT_ISSUER" --api-secret="$AMO_JWT_SECRET"
```

Set the two variables in your shell only. Never commit them.
