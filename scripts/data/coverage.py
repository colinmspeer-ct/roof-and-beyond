"""Load separately researched town articles for each county coverage batch."""

import json
from pathlib import Path


def load_coverage(county: str) -> list[dict]:
    path = Path(__file__).with_name(f"{county}-coverage.json")
    return json.loads(path.read_text()) if path.exists() else []
