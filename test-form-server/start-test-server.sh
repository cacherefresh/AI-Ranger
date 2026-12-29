#!/usr/bin/env bash
# Starts the practice form server. Press Ctrl+C to stop it.
# Another port: PORT=9000 ./start-test-server.sh

cd "$(dirname "$0")" || exit 1

# Node installed with nvm is not on the path outside a terminal, so load nvm if it is there.
if ! command -v node >/dev/null && [ -s "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
fi

if ! command -v node >/dev/null; then
  echo "Node is not installed. Install Node.js, then run this again." >&2
  echo "See docs/HUMAN_DEVELOPER_INSTRUCTIONS/A_install_and_test_firefox_extension.md" >&2
  exit 1
fi

exec node server.mjs
