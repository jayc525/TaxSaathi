import pathlib
import sys
import unittest

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent))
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
