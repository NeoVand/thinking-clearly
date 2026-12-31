#!/bin/bash
# Restart the private print room without generating artwork.
set -eu
cd "$(dirname "$0")/../.."
url="http://127.0.0.1:4296/Design/Sunburst/press/"
if curl -fsS "$url" 2>/dev/null | grep -q 'Second Look · The print room'; then
  open "$url"
  exit 0
fi
node scripts/print-review/build.cjs
(sleep 1; open "$url") &
exec node scripts/print-review/server.cjs
