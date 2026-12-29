"""Corrected measurement for 513 Penn Ayr Road.

The stored trace stopped at the bright main roof and left out the west wing.
On the 2021 PEMA image the wing runs along the west side of the house. Moving
the west eave out to that wing, and using the 4/12 pitch that matches the
corrected plan area, brings total area in line with the Roofr report.
"""

from __future__ import annotations

import math

# Pixel corners on the 900 px / 45 m Web-Mercator PEMA export centered on the house.
# Ground scale is applied later. West edge is the outer edge of the omitted wing.
FT_PER_PX = 0.25041251739547205

OUTLINE = [
    (356.0, 354.5),  # northwest, outer wing
    (516.5, 351.7),  # northeast
    (518.8, 458.1),
    (541.0, 457.6),  # east step
    (542.8, 539.0),  # southeast
    (356.0, 542.5),  # southwest, outer wing
]

# Internal lines kept from the stored trace, shifted only where the west wing
# changes the west wall. These are the dormer / cross-gable flashings.
INTERNAL = {
    "ridge_ft": 48.1,  # stored ridge; wing does not lengthen the main ridge
    "wall_ft": 27.0 + 10.0 / 12.0,
    "step_ft": 43.0 + 7.0 / 12.0,
}


def _dist(a, b) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1]) * FT_PER_PX


def _area(poly) -> float:
    total = 0.0
    for i, (x1, y1) in enumerate(poly):
        x2, y2 = poly[(i + 1) % len(poly)]
        total += x1 * y2 - x2 * y1
    return abs(total) / 2.0 * FT_PER_PX * FT_PER_PX


def measure(pitch_x12: float = 4.0) -> dict:
    factor = math.sqrt(1.0 + (pitch_x12 / 12.0) ** 2)
    plan = _area(OUTLINE)
    # Gable: north and south edges are rakes and follow the pitch. East, west,
    # and the east step are eaves / steps and stay plan length.
    north = _dist(OUTLINE[0], OUTLINE[1]) * factor
    south = _dist(OUTLINE[4], OUTLINE[5]) * factor
    east_upper = _dist(OUTLINE[1], OUTLINE[2])
    east_step = _dist(OUTLINE[2], OUTLINE[3])
    east_lower = _dist(OUTLINE[3], OUTLINE[4])
    west = _dist(OUTLINE[5], OUTLINE[0])
    eaves = east_upper + east_lower + west
    rakes = north + south
    pitched = plan * factor
    return {
        "address": "513 Penn Ayr Rd, Camp Hill, PA 17011, USA",
        "imagery": "PA PASDA PEMA 2021-2023",
        "facets": 6,
        "pitch": f"{int(pitch_x12)}/12",
        "pitch_x12": pitch_x12,
        "plan_sqft": round(plan),
        "area_sqft": round(pitched),
        "squares": round(pitched / 100.0, 1),
        "eaves_ft": eaves,
        "rakes_ft": rakes,
        "ridges_ft": INTERNAL["ridge_ft"],
        "hips_ft": 0.0,
        "valleys_ft": 0.0,
        "wall_ft": INTERNAL["wall_ft"],
        "step_ft": INTERNAL["step_ft"] + east_step,
        "outline": OUTLINE,
        "edge_labels": {
            "north_rake": north,
            "south_rake": south,
            "east_upper_eave": east_upper,
            "east_lower_eave": east_lower,
            "west_eave": west,
            "east_step": east_step,
        },
    }


if __name__ == "__main__":
    import json

    print(json.dumps(measure(), indent=2))
