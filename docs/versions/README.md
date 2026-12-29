# How-to-use guides for earlier versions

This folder keeps the how-to-use guide as it was at each **major release** (`v1.0.0`, `v2.0.0`, and so on). The guide for the current version is [../HOW_TO_USE_LATEST.md](../HOW_TO_USE_LATEST.md).

| File | What it is |
| --- | --- |
| `../HOW_TO_USE_LATEST.md` | The guide for the version in development now. It changes often. |
| `HOW_TO_USE_v#.0.0.md` | A copy of the guide, taken when that major version was released. It never changes afterward. |

There are no files here yet, because there has been no major release.

## How it works

- Only major releases get a file here. This keeps the folder small.
- Every release, major or not, also gets its guide attached to its release on GitHub, next to the extension package. Look there for the guide to a version that has no file here.
- The copy is made while preparing the release, so it is part of the commit the release tag points to:

  ```
  cp docs/HOW_TO_USE_LATEST.md docs/versions/HOW_TO_USE_v1.0.0.md
  ```

- The QA checks refuse a major release to `sanctuary` if the copy is missing or differs from the latest guide.
- Never edit a file in this folder after its release. To correct the guide, change `HOW_TO_USE_LATEST.md`.

The full release steps are in [../../HUMAN_DEVELOPER_INSTRUCTIONS/C_release_development_to_sanctuary.md](../../HUMAN_DEVELOPER_INSTRUCTIONS/C_release_development_to_sanctuary.md).
