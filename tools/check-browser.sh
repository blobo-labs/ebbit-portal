#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
root=$(mktemp -d)
mkdir "$root/ebbit-portal"
cp -R assets *.html *.js style.css "$root/ebbit-portal/"
python3 -m http.server 18123 --bind 127.0.0.1 --directory "$root" >"$root/server.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; wait "$pid" 2>/dev/null || true; rm -rf "$root"' EXIT
for attempt in {1..40}; do
    kill -0 "$pid"
    if curl -fsS http://127.0.0.1:18123/ebbit-portal/ >/dev/null 2>&1; then break; fi
    sleep .25
done
kill -0 "$pid"
node tools/check-browser.cjs
