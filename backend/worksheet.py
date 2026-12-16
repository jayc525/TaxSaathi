"""Local worksheet. Amounts are stored in whole rupees."""
import json
import re
import sys

def calculate(rows):
    if not isinstance(rows, list) or not 1 <= len(rows) <= 30:
        raise ValueError("Enter 1 to 30 payments.")
    totals = {}
    for i, row in enumerate(rows, 1):
        if not isinstance(row, dict) or row.get("source") not in ("Salary", "Freelance", "Interest", "Other"):
            raise ValueError("Select an income source.")
        values = [row.get("gross"), row.get("tds")]
        if not all(isinstance(v, str) and re.fullmatch(r"[0-9]{1,11}", v) for v in values):
            raise ValueError(f"Row {i} needs whole rupees without commas.")
        gross, tds = map(int, values)
        if not gross or tds > gross:
            raise ValueError(f"Check row {i}. Income must be positive and TDS cannot exceed income.")
        bucket = totals.setdefault(row["source"], [0, 0])
        bucket[0] += gross
        bucket[1] += tds
    return dict(sources=totals, gross=sum(x[0] for x in totals.values()),
                tds=sum(x[1] for x in totals.values()))

if __name__ == "__main__":
    try:
        print(json.dumps(calculate(json.load(sys.stdin))))
    except ValueError as error:
        print(json.dumps({"error": str(error)}))
