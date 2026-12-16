"""Vercel Python serverless function for the income & TDS worksheet."""
from http.server import BaseHTTPRequestHandler
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from backend.worksheet import calculate


class handler(BaseHTTPRequestHandler):
    """Handle POST /worksheet requests via Vercel's Python runtime."""

    def _reply(self, code, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _unsupported(self):
        self._reply(415, {})

    do_GET = do_HEAD = do_PUT = do_PATCH = do_DELETE = do_OPTIONS = _unsupported

    def do_POST(self):
        content_type = (self.headers.get("Content-Type") or "").split(";")[0].strip().lower()
        if content_type != "application/json":
            return self._reply(415, {})
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            return self._reply(400, {"error": "Invalid Content-Length."})
        if length > 8192:
            return self._reply(413, {"error": "Too many payments."})
        raw = self.rfile.read(length) if length > 0 else b""
        if len(raw) > 8192:
            return self._reply(413, {"error": "Too many payments."})
        try:
            payload = json.loads(raw.decode("utf-8"))
            self._reply(200, calculate(payload))
        except (ValueError, UnicodeDecodeError) as error:
            self._reply(400, {"error": str(error)})

    def log_message(self, format, *args):
        return
