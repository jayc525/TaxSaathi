import http.server
import json
import pathlib
import sys
import threading
import unittest
import urllib.error
import urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
from api.worksheet import handler
from backend.worksheet import calculate

class WorksheetTest(unittest.TestCase):
    def test_groups(self):
        row = dict(source="Salary", gross="50000", tds="2000")
        result = calculate([row, row, dict(source="Other", gross="500", tds="0")])
        self.assertEqual(result["sources"]["Salary"], [100000, 4000])
        self.assertEqual(result["gross"], 100500)

    def test_invalid(self):
        for amount in ["-1", "0", "3.5", "2", ""]:
            with self.assertRaises(ValueError):
                calculate([dict(source="Other", gross=amount, tds="5")])

    def test_vercel_handler(self):
        server = http.server.HTTPServer(("127.0.0.1", 0), handler)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        def stop():
            server.shutdown()
            thread.join(timeout=2)
            server.server_close()
        self.addCleanup(stop)
        url = f"http://127.0.0.1:{server.server_port}/worksheet"

        req = urllib.request.Request(
            url,
            data=json.dumps([{"source": "Salary", "gross": "30000", "tds": "1000"}]).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req) as resp:
            self.assertEqual(resp.status, 200)
            self.assertEqual(json.loads(resp.read().decode("utf-8"))["tds"], 1000)

        bad_req = urllib.request.Request(
            url,
            data=json.dumps([{"source": "Salary", "gross": "30000", "tds": "31000"}]).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(bad_req)
        self.assertEqual(ctx.exception.code, 400)
        ctx.exception.close()

        with self.assertRaises(urllib.error.HTTPError) as get_ctx:
            urllib.request.urlopen(url)
        self.assertEqual(get_ctx.exception.code, 415)
        get_ctx.exception.close()
