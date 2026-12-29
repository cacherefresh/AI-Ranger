# Workflow files to copy by hand

The bot app cannot push files under `.github/workflows/` because it has no Workflows permission. Copy these files into `.github/workflows/` yourself, keeping the same file names:

- `bypass-.github/workflows/ci.yml` goes to `.github/workflows/ci.yml`
- `bypass-.github/workflows/release.yml` goes to `.github/workflows/release.yml`

The workflows also expect `.github/scripts/validate-manifest.cjs`, which is on the `feature/github-setup` branch. Do not merge this scratch branch.
