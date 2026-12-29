#!/usr/bin/env bash
# Checks for a pull request into sanctuary, which is a release.
#
#   1. The version in manifest.json has not been released before.
#   2. A major release (#.0.0) has its copy of the how-to-use guide in
#      docs/versions/, identical to docs/HOW_TO_USE_LATEST.md.
#
# Run it from the repo root. That the guide names the same version as the
# manifest is checked by the unit tests, on every pull request.

set -euo pipefail

version=$(jq -r .version CacheRefresh-AI-Ranger-Fenrir/manifest.json)
tag="v$version"
echo "Release check for $tag"

if [ -n "$(git ls-remote --tags origin "refs/tags/$tag")" ]; then
  echo "::error::$tag has already been released. Raise the version in manifest.json and in docs/HOW_TO_USE_LATEST.md."
  exit 1
fi

if [[ "$version" =~ ^[1-9][0-9]*\.0\.0$ ]]; then
  copy="docs/versions/HOW_TO_USE_$tag.md"
  if [ ! -f "$copy" ]; then
    echo "::error::$tag is a major release, so it needs $copy. Make it with: cp docs/HOW_TO_USE_LATEST.md $copy"
    exit 1
  fi
  if ! cmp --silent docs/HOW_TO_USE_LATEST.md "$copy"; then
    echo "::error::$copy differs from docs/HOW_TO_USE_LATEST.md. Copy the latest guide over it again."
    exit 1
  fi
  echo "Major release: $copy matches the latest guide."
else
  echo "Not a major release: no copy of the guide is needed in docs/versions/."
fi
