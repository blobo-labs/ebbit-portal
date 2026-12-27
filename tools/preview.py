"""Serve just the public site files at the GitHub Pages project path."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory


class Server(ThreadingHTTPServer):
    request_queue_size = 64


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"


if __name__ == "__main__":
    source = Path(__file__).resolve().parents[1]
    with TemporaryDirectory() as folder:
        root = Path(folder) / "ebbit-portal"
        root.mkdir()
        for name in ("index.html", "style.css", "site.js", "assets"):
            (root / name).symlink_to(source / name)
        with Server(("127.0.0.1", 4173), partial(Handler, directory=folder)) as server:
            print("http://127.0.0.1:4173/ebbit-portal/", flush=True)
            server.serve_forever()
