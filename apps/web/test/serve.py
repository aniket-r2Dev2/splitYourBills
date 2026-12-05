"""Serve the static release with the configured Pages headers for local CI."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from functools import partial

ROOT = Path("dist").resolve()
rules = {}
for line in (ROOT / "_headers").read_text().splitlines():
    if not line.strip():
        continue
    if not line.startswith(" "):
        rule = line.strip()
        rules[rule] = {}
    else:
        key, value = line.strip().split(":", 1)
        rules[rule][key] = value.strip()

class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        headers = dict(rules.get("/*", {}))
        headers.update(rules.get(urlsplit(self.path).path, {}))
        for key, value in headers.items():
            self.send_header(key, value)
        super().end_headers()

ThreadingHTTPServer(("127.0.0.1", 8765), partial(Handler, directory=str(ROOT))).serve_forever()
