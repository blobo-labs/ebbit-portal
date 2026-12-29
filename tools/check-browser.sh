#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")/.."
root=$(mktemp -d)
trap 'rm -rf "$root"' EXIT
mkdir "$root/ebbit-portal"
cp -R assets *.html *.js style.css "$root/ebbit-portal/"
python3 - "$root" <<'PY'
import functools, http.server, subprocess, sys, threading

handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=sys.argv[1])
http.server.ThreadingHTTPServer.request_queue_size = 128
with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
    threading.Thread(target=server.serve_forever, daemon=True).start()
    try:
        sys.exit(subprocess.call(["node", "tools/check-browser.cjs", str(server.server_port)]))
    finally:
        server.shutdown()
PY
