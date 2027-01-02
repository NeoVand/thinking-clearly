#!/bin/bash
# Local only. Starting a review never submits artwork or publishes decisions.
set -eu
cd "$(dirname "$0")/../.."
url="http://127.0.0.1:${REVIEW_PORT:-4307}/"
if curl -fsS "$url" 2>/dev/null | grep -q 'Moving prints · Second Look'; then
  open "$url"
  exit 0
fi
if [ ! -f "${REVIEW_ART:-output/Design/Moving-Prints}/queue.json" ]; then
  echo "Open the review on the Mac holding the Moving-Prints archive."
  exit 1
fi
# Finder launches with a minimal PATH. Prefer a local install when available.
runtime="$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node"
export PATH="$PATH:$HOME/.vite-plus/bin:/opt/homebrew/bin:/usr/local/bin:$runtime/bin"
export NODE_PATH="${NODE_PATH:-}:$runtime/node_modules"
(sleep 1; open "$url") &
exec node scripts/film-review/server.cjs
