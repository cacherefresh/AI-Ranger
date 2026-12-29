# Human developer instructions

These are the steps a person performs by hand. Agents do not do them.

| File | When to use it |
| --- | --- |
| [A_install_and_test_firefox_extension.md](A_install_and_test_firefox_extension.md) | Loading the extension into Firefox and testing it during development. |
| [B_merge_feature_to_development.md](B_merge_feature_to_development.md) | Pushing a feature or bugfix branch and merging it to `development`. |
| [C_release_development_to_sanctuary.md](C_release_development_to_sanctuary.md) | Testing `development`, merging it to `sanctuary`, and tagging a release. |
| [D_list_on_firefox_addons.md](D_list_on_firefox_addons.md) | Listing the extension on Firefox Add-ons the first time, and publishing updates. |

The usual order for a change is A, then B. For a release it is C, then D.

The extension is still being built, so some steps refer to things a later phase will add, such as the QA workflow and most of the manual test checklist. Use the parts that exist in the build you have.
