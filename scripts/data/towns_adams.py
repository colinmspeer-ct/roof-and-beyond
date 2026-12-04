"""Adams County principal-town records for county and town pages."""

import json
from pathlib import Path

TOWNS = json.loads((Path(__file__).with_name("towns_adams.json")).read_text())
