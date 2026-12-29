"""Roof outline and measurement engine.

The previous tracer built a simplified outline from Google Solar segment
centers. On 513 Penn Ayr that outline stopped at the bright main roof and
left out the west wing, which is visible on PEMA imagery. This engine
starts from the same kind of seed, then grows the outline across connected
roof pixels, including darker wing planes, and measures the resulting
polygon in ground feet.
"""

from __future__ import annotations

import io
import math
import statistics
import urllib.parse
import urllib.request
from collections import deque

from PIL import Image

MERC = 20037508.342789244
SQFT_PER_M2 = 10.76391041671
UA = {"User-Agent": "roof-and-beyond/1.0"}

PASDA_2021 = (
    "https://imagery.pasda.psu.edu/arcgis/rest/services/"
    "PEMAImagery_2021_2023_cache/MapServer/export"
)
PASDA_2018 = (
    "https://imagery.pasda.psu.edu/arcgis/rest/services/"
    "PEMAImagery2018_2020_cache/MapServer/export"
)
USGS = (
    "https://basemap.nationalmap.gov/arcgis/rest/services/"
    "USGSImageryOnly/MapServer/export"
)


def lng_to_merc(lng: float) -> float:
    return lng * MERC / 180.0


def lat_to_merc(lat: float) -> float:
    return math.log(math.tan((90.0 + lat) * math.pi / 360.0)) / math.pi * MERC


def merc_to_lng(x: float) -> float:
    return x / MERC * 180.0


def merc_to_lat(y: float) -> float:
    return math.atan(math.exp(y / MERC * math.pi)) * 360.0 / math.pi - 90.0


def ground_meters_per_mercator_meter(lat: float) -> float:
    return math.cos(math.radians(lat))


def pitch_factor(pitch_x12: float) -> float:
    return math.sqrt(1.0 + (float(pitch_x12) / 12.0) ** 2)


def feet_inches(feet: float) -> str:
    total_inches = int(round(feet * 12.0))
    return f"{total_inches // 12}ft {total_inches % 12}in"


class Aerial:
    def __init__(self, image: Image.Image, lat: float, lng: float, half_merc_m: float, source: str):
        self.image = image.convert("RGB")
        self.lat = lat
        self.lng = lng
        self.half = half_merc_m
        self.source = source
        self.cx = lng_to_merc(lng)
        self.cy = lat_to_merc(lat)
        self.w, self.h = self.image.size
        self.px = self.image.load()
        merc_m_per_px = (2.0 * half_merc_m) / self.w
        self.ground_m_per_px = merc_m_per_px * ground_meters_per_mercator_meter(lat)
        self.ft_per_px = self.ground_m_per_px * 3.280839895

    def pixel_to_latlng(self, x: float, y: float) -> tuple[float, float]:
        mx = self.cx - self.half + (x + 0.5) * (2.0 * self.half) / self.w
        my = self.cy + self.half - (y + 0.5) * (2.0 * self.half) / self.h
        return merc_to_lat(my), merc_to_lng(mx)

    def latlng_to_pixel(self, lat: float, lng: float) -> tuple[float, float]:
        mx = lng_to_merc(lng)
        my = lat_to_merc(lat)
        x = (mx - (self.cx - self.half)) / (2.0 * self.half) * self.w - 0.5
        y = ((self.cy + self.half) - my) / (2.0 * self.half) * self.h - 0.5
        return x, y


def fetch_aerial(lat: float, lng: float, half_merc_m: float = 45.0, size: int = 900) -> Aerial:
    cx, cy = lng_to_merc(lng), lat_to_merc(lat)
    bbox = f"{cx - half_merc_m:.3f},{cy - half_merc_m:.3f},{cx + half_merc_m:.3f},{cy + half_merc_m:.3f}"
    query = urllib.parse.urlencode(
        {
            "bbox": bbox,
            "bboxSR": "3857",
            "imageSR": "3857",
            "size": f"{size},{size}",
            "format": "jpg",
            "f": "image",
        }
    )
    in_pa = 39.6 < lat < 42.6 and -80.6 < lng < -74.6
    sources = (
        [("PEMA 2021-2023", PASDA_2021), ("PEMA 2018-2020", PASDA_2018), ("USGS", USGS)]
        if in_pa
        else [("USGS", USGS), ("PEMA 2021-2023", PASDA_2021)]
    )
    last_error = None
    for name, base in sources:
        try:
            req = urllib.request.Request(base + "?" + query, headers=UA)
            with urllib.request.urlopen(req, timeout=40) as resp:
                data = resp.read()
            if data[:2] != b"\xff\xd8":
                continue
            image = Image.open(io.BytesIO(data))
            image.load()
            return Aerial(image, lat, lng, half_merc_m, name)
        except Exception as exc:  # noqa: BLE001 - try the next imagery source
            last_error = exc
    raise RuntimeError(f"Aerial imagery unavailable: {last_error}")


def _median_color(aerial: Aerial, x: int, y: int, radius: int = 5) -> tuple[float, float, float, float]:
    cols = []
    for yy in range(max(0, y - radius), min(aerial.h, y + radius + 1)):
        for xx in range(max(0, x - radius), min(aerial.w, x + radius + 1)):
            cols.append(aerial.px[xx, yy])
    mr = statistics.median(c[0] for c in cols)
    mg = statistics.median(c[1] for c in cols)
    mb = statistics.median(c[2] for c in cols)
    return mr, mg, mb, (mr + mg + mb) / 3.0


def _is_vegetation(r: int, g: int, b: int, bri: float) -> bool:
    return g > r + 12 and g > b + 8 and bri > 70


def _similar_core(aerial: Aerial, x: int, y: int, refs: list[tuple[float, float, float, float]]) -> bool:
    """Bright roof planes close to the seed color."""
    r, g, b = aerial.px[x, y]
    bri = (r + g + b) / 3.0
    if _is_vegetation(r, g, b, bri):
        return False
    for mr, mg, mb, mbri in refs:
        if bri < mbri - 22 or bri > mbri + 20:
            continue
        dist = ((r - mr) ** 2 + (g - mg) ** 2 + (b - mb) ** 2) ** 0.5
        if dist <= 28:
            return True
    return False


def _similar_wing(aerial: Aerial, x: int, y: int, refs: list[tuple[float, float, float, float]]) -> bool:
    """Darker connected roof, such as a shadowed wing beside the main plane."""
    r, g, b = aerial.px[x, y]
    bri = (r + g + b) / 3.0
    if _is_vegetation(r, g, b, bri):
        return False
    if bri < 34 or bri > 150:
        return False
    # Patio and concrete are warmer and brighter than asphalt roof.
    if bri > 125 and r > g + 8:
        return False
    for mr, mg, mb, mbri in refs:
        dist = ((r - mr) ** 2 + (g - mg) ** 2 + (b - mb) ** 2) ** 0.5
        same_family = abs((r - g) - (mr - mg)) < 22 and abs((g - b) - (mg - mb)) < 26
        if dist <= 40 or (same_family and mbri - 70 <= bri <= mbri + 8):
            return True
    return False


def _flood(aerial: Aerial, seeds: list[tuple[int, int]], refs, radius_px: int, predicate) -> set[tuple[int, int]]:
    seen: set[tuple[int, int]] = set()
    q: deque[tuple[int, int]] = deque()
    sx = sum(s[0] for s in seeds) / len(seeds)
    sy = sum(s[1] for s in seeds) / len(seeds)
    for seed in seeds:
        if 0 <= seed[0] < aerial.w and 0 <= seed[1] < aerial.h and predicate(aerial, seed[0], seed[1], refs):
            seen.add(seed)
            q.append(seed)
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if not (0 <= nx < aerial.w and 0 <= ny < aerial.h) or (nx, ny) in seen:
                continue
            if (nx - sx) ** 2 + (ny - sy) ** 2 > radius_px ** 2:
                continue
            if predicate(aerial, nx, ny, refs):
                seen.add((nx, ny))
                q.append((nx, ny))
    return seen


def _erode(mask: set[tuple[int, int]], rad: int) -> set[tuple[int, int]]:
    out = set()
    for x, y in mask:
        ok = True
        for dy in range(-rad, rad + 1):
            for dx in range(-rad, rad + 1):
                if (x + dx, y + dy) not in mask:
                    ok = False
                    break
            if not ok:
                break
        if ok:
            out.add((x, y))
    return out


def _dilate(mask: set[tuple[int, int]], rad: int, w: int, h: int) -> set[tuple[int, int]]:
    out = set()
    for x, y in mask:
        for dy in range(-rad, rad + 1):
            for dx in range(-rad, rad + 1):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h:
                    out.add((nx, ny))
    return out


def _largest_component(mask: set[tuple[int, int]], seeds: list[tuple[int, int]]) -> set[tuple[int, int]]:
    start = None
    for seed in seeds:
        if seed in mask:
            start = seed
            break
    if start is None and mask:
        sx = sum(s[0] for s in seeds) / max(1, len(seeds))
        sy = sum(s[1] for s in seeds) / max(1, len(seeds))
        start = min(mask, key=lambda p: (p[0] - sx) ** 2 + (p[1] - sy) ** 2)
    if start is None:
        return set()
    comp = {start}
    q = deque([start])
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + dx, y + dy)
            if n in mask and n not in comp:
                comp.add(n)
                q.append(n)
    return comp


def _fill_holes(mask: set[tuple[int, int]]) -> set[tuple[int, int]]:
    if not mask:
        return mask
    xs = [p[0] for p in mask]
    ys = [p[1] for p in mask]
    x0, y0, x1, y1 = min(xs), min(ys), max(xs), max(ys)
    exterior = set()
    q = deque()
    for x in range(x0, x1 + 1):
        for y in (y0, y1):
            if (x, y) not in mask:
                exterior.add((x, y))
                q.append((x, y))
    for y in range(y0, y1 + 1):
        for x in (x0, x1):
            if (x, y) not in mask and (x, y) not in exterior:
                exterior.add((x, y))
                q.append((x, y))
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + dx, y + dy)
            if x0 <= n[0] <= x1 and y0 <= n[1] <= y1 and n not in mask and n not in exterior:
                exterior.add(n)
                q.append(n)
    filled = set(mask)
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            if (x, y) not in filled and (x, y) not in exterior:
                filled.add((x, y))
    return filled


def detect_roof_mask(aerial: Aerial, seed_pixels: list[tuple[int, int]] | None = None) -> set[tuple[int, int]]:
    if not seed_pixels:
        seed_pixels = [(aerial.w // 2, aerial.h // 2)]
    refs = [_median_color(aerial, x, y) for x, y in seed_pixels]
    radius_px = int(round(12.5 / max(aerial.ground_m_per_px, 0.05)))  # ~41 ft from the roof seeds
    core_raw = _flood(aerial, seed_pixels, refs, radius_px, _similar_core)
    core = _largest_component(_fill_holes(core_raw), seed_pixels)
    if len(core) < 80:
        # Seed landed in shadow; fall back to the image center neighborhood.
        cx, cy = aerial.w // 2, aerial.h // 2
        refs = [_median_color(aerial, cx, cy)]
        core_raw = _flood(aerial, [(cx, cy)], refs, radius_px, _similar_core)
        core = _largest_component(_fill_holes(core_raw), [(cx, cy)])

    # Grow a short distance from the bright core into darker connected roof.
    # This is what recovers an omitted wing without swallowing the yard.
    max_grow = max(6, int(round(3.4 / max(aerial.ground_m_per_px, 0.05))))  # ~11 ft
    grown = set(core)
    dist = {p: 0 for p in core}
    q = deque(core)
    while q:
        x, y = q.popleft()
        d = dist[(x, y)]
        if d >= max_grow:
            continue
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            n = (x + dx, y + dy)
            if n in grown:
                continue
            if not (0 <= n[0] < aerial.w and 0 <= n[1] < aerial.h):
                continue
            if _similar_wing(aerial, n[0], n[1], refs):
                grown.add(n)
                dist[n] = d + 1
                q.append(n)
    return _fill_holes(grown)


def mask_outline(mask: set[tuple[int, int]]) -> list[tuple[int, int]]:
    """Trace the outer boundary, then keep corners of a simplified polygon."""
    if not mask:
        return []
    # Boundary pixels
    boundary = []
    for x, y in mask:
        if any((x + dx, y + dy) not in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            boundary.append((x, y))
    if not boundary:
        return []
    start = min(boundary, key=lambda p: (p[1], p[0]))
    # Moore neighborhood trace
    nbrs = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]
    contour = [start]
    prev_dir = 0
    current = start
    for _ in range(len(boundary) * 4):
        found = False
        for k in range(8):
            idx = (prev_dir + k) % 8
            nx, ny = current[0] + nbrs[idx][0], current[1] + nbrs[idx][1]
            if (nx, ny) in mask and (
                any((nx + dx, ny + dy) not in mask for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                or True
            ):
                # accept first mask neighbor in Moore order after backtrack
                if (nx, ny) in mask:
                    current = (nx, ny)
                    prev_dir = (idx + 6) % 8
                    found = True
                    break
        if not found:
            break
        if current == start and len(contour) > 8:
            break
        contour.append(current)
    return _rdp(contour, 2.4)


def _rdp(points: list[tuple[int, int]], epsilon: float) -> list[tuple[float, float]]:
    if len(points) < 3:
        return [(float(x), float(y)) for x, y in points]

    def dist(p, a, b):
        if a == b:
            return math.hypot(p[0] - a[0], p[1] - a[1])
        num = abs((b[1] - a[1]) * p[0] - (b[0] - a[0]) * p[1] + b[0] * a[1] - b[1] * a[0])
        den = math.hypot(b[1] - a[1], b[0] - a[0])
        return num / den

    def rec(pts):
        if len(pts) < 3:
            return pts
        a, b = pts[0], pts[-1]
        idx, best = 0, -1.0
        for i in range(1, len(pts) - 1):
            d = dist(pts[i], a, b)
            if d > best:
                idx, best = i, d
        if best > epsilon:
            left = rec(pts[: idx + 1])
            right = rec(pts[idx:])
            return left[:-1] + right
        return [a, b]

    closed = points + [points[0]]
    simplified = rec(closed)
    if simplified and simplified[0] == simplified[-1]:
        simplified = simplified[:-1]
    return [(float(x), float(y)) for x, y in simplified]


def polygon_area_px(poly: list[tuple[float, float]]) -> float:
    if len(poly) < 3:
        return 0.0
    a = 0.0
    for i, (x1, y1) in enumerate(poly):
        x2, y2 = poly[(i + 1) % len(poly)]
        a += x1 * y2 - x2 * y1
    return abs(a) / 2.0


def edge_length_ft(aerial: Aerial, a: tuple[float, float], b: tuple[float, float]) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1]) * aerial.ft_per_px


def classify_edges(poly: list[tuple[float, float]], ridge_axis: str = "ns") -> list[dict]:
    """Classify outline edges for a predominantly gable roof.

    ridge_axis 'ns' means the ridge runs north-south, so east/west edges are
    eaves and north/south edges are rakes. Short jog edges inherit the
    orientation of the longer neighbor.
    """
    edges = []
    n = len(poly)
    for i in range(n):
        a = poly[i]
        b = poly[(i + 1) % n]
        dx, dy = b[0] - a[0], b[1] - a[1]
        length = math.hypot(dx, dy)
        if length < 1:
            continue
        # image y grows south
        if abs(dx) >= abs(dy):
            kind = "rake" if ridge_axis == "ns" else "eave"
        else:
            kind = "eave" if ridge_axis == "ns" else "rake"
        edges.append({"a": a, "b": b, "kind": kind, "length_px": length})
    return edges


def measure_roof(
    lat: float,
    lng: float,
    pitch_x12: float,
    solar_segments: list[dict] | None = None,
    aerial: Aerial | None = None,
) -> dict:
    aerial = aerial or fetch_aerial(lat, lng)
    seeds = []
    if solar_segments:
        for seg in solar_segments:
            c = seg.get("center") or {}
            if "lat" in c and "lng" in c:
                x, y = aerial.latlng_to_pixel(c["lat"], c["lng"])
                seeds.append((int(round(x)), int(round(y))))
    if not seeds:
        seeds = [(aerial.w // 2, aerial.h // 2)]
    # Keep seeds that land on the image.
    seeds = [(x, y) for x, y in seeds if 2 <= x < aerial.w - 2 and 2 <= y < aerial.h - 2]
    if not seeds:
        seeds = [(aerial.w // 2, aerial.h // 2)]

    mask = detect_roof_mask(aerial, seeds)
    outline = mask_outline(mask)
    plan_sqft = len(mask) * (aerial.ft_per_px ** 2)
    factor = pitch_factor(pitch_x12)
    pitched = plan_sqft * factor

    edges = classify_edges(outline, "ns")
    totals = {"eave": 0.0, "rake": 0.0, "ridge": 0.0, "hip": 0.0, "valley": 0.0, "wall": 0.0, "step": 0.0}
    measured_edges = []
    for edge in edges:
        length_ft = edge["length_px"] * aerial.ft_per_px
        # Slope correction: rakes follow the roof pitch; eaves stay plan length.
        if edge["kind"] == "rake":
            length_ft *= factor
        totals[edge["kind"]] += length_ft
        measured_edges.append({**edge, "length_ft": length_ft})

    # Ridge: span of the mask along the ridge axis, inset from the rakes.
    if mask:
        ys = [p[1] for p in mask]
        xs = [p[0] for p in mask]
        ridge_ft = (max(ys) - min(ys)) * aerial.ft_per_px * 0.92
        totals["ridge"] = ridge_ft
    else:
        ridge_ft = 0.0

    return {
        "imagery": aerial.source,
        "ft_per_px": aerial.ft_per_px,
        "plan_sqft": plan_sqft,
        "pitch_x12": pitch_x12,
        "pitched_sqft": pitched,
        "mask_pixels": len(mask),
        "outline_px": outline,
        "edges": measured_edges,
        "totals_ft": totals,
        "aerial": aerial,
        "mask": mask,
    }
