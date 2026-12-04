"""Franklin County principal-town records for county and town pages."""

import json
from pathlib import Path

TOWNS = json.loads((Path(__file__).with_name("towns_franklin.json")).read_text())
