#!/usr/bin/env python3
"""Build unique page copy for Roof & Beyond Home Solutions.

Town prose lives in scripts/data/towns_*.py. This script only assembles
metadata, FAQs, and JSON. It does not swap a town name into a shared essay.
"""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent / "data"))
COPY_PATH = ROOT / "scripts" / "data" / "local_copy.json"

from towns_lancaster import TOWNS as LANCASTER  # noqa: E402
from towns_lancaster_rest import TOWNS as LANCASTER_REST  # noqa: E402
from towns_chester import TOWNS as CHESTER  # noqa: E402
from towns_delaware import TOWNS as DELAWARE  # noqa: E402
from towns_york import TOWNS as YORK  # noqa: E402
from towns_cumberland import TOWNS as CUMBERLAND  # noqa: E402
from towns_extension import DAUPHIN, YORK_EXTENSION  # noqa: E402
from towns_adams import TOWNS as ADAMS  # noqa: E402
from towns_franklin import TOWNS as FRANKLIN  # noqa: E402
from towns_lebanon import TOWNS as LEBANON  # noqa: E402

COUNTIES = {
    "lancaster": {
        "slug": "lancaster-county-pennsylvania",
        "name": "Lancaster County",
    },
    "chester": {
        "slug": "chester-county-pennsylvania",
        "name": "Chester County",
    },
    "delaware": {
        "slug": "delaware-county-pennsylvania",
        "name": "Delaware County",
    },
    "york": {
        "slug": "york-county-pennsylvania",
        "name": "York County",
    },
    "dauphin": {"slug": "dauphin-county-pennsylvania", "name": "Dauphin County"},
    "cumberland": {
        "slug": "cumberland-county-pennsylvania",
        "name": "Cumberland County",
    },
    "adams": {"slug": "adams-county-pennsylvania", "name": "Adams County"},
    "franklin": {"slug": "franklin-county-pennsylvania", "name": "Franklin County"},
    "lebanon": {"slug": "lebanon-county-pennsylvania", "name": "Lebanon County"},
}

SERVICES = [
    ("roofing", "Roofing", "roofing"),
    ("siding", "Siding", "siding"),
    ("windows", "Windows and Doors", "windows"),
    ("gutters", "Gutters", "gutters"),
    ("gutter_guards", "Gutter Protection", "gutter-protection"),
]

def clean(text: str) -> str:
    text = re.sub(r"[ \t]+\n", "\n", text.strip())
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text


def paragraphs(text: str) -> list[str]:
    parts = [re.sub(r"\s+", " ", p).strip() for p in clean(text).split("\n\n")]
    return [p for p in parts if p]


def wc(text: str) -> int:
    return len(re.findall(r"[A-Za-z0-9'&-]+", text))


def scrub(text: str) -> str:
    """Rewrite retired service names in published town copy."""
    if not text:
        return text
    replacements = (
        ("roofing, roof repair, siding, windows, gutters, and gutter guards",
         "roofing, siding, windows and doors, gutters, and gutter protection"),
        ("Roofing, roof repair, siding, windows, gutters, and gutter guards",
         "Roofing, siding, windows and doors, gutters, and gutter protection"),
        ("roofing, roof repair, siding, windows, gutters, or gutter guards",
         "roofing, siding, windows and doors, gutters, or gutter protection"),
        ("Roofing, roof repair, siding, windows, gutters, or gutter guards",
         "Roofing, siding, windows and doors, gutters, or gutter protection"),
        ("roofing, roof repair, siding, windows, and gutters",
         "roofing, siding, windows and doors, and gutters"),
        ("siding, windows, gutters, and gutter guards",
         "siding, windows and doors, gutters, and gutter protection"),
        ("siding, windows, gutters, or gutter guards",
         "siding, windows and doors, gutters, or gutter protection"),
        (", roof repair, siding", ", siding"),
        ("roofing, roof repair, siding", "roofing, siding"),
        ("Roofing, roof repair, siding", "Roofing, siding"),
        ("and roof repair,", "and"),
        ("and roof repair ", "and "),
        ("or roof repair,", "or"),
        ("Gutter Guards", "Gutter Protection"),
        ("gutter guards", "gutter protection"),
        ("Gutter guards", "Gutter Protection"),
        ("Gutter Guard", "Gutter Protection"),
        ("gutter guard", "gutter protection"),
        ("siding, windows, gutters", "siding, windows and doors, gutters"),
        ("windows, gutters, and gutter protection", "windows and doors, gutters, and gutter protection"),
        ("windows, gutters, or gutter protection", "windows and doors, gutters, or gutter protection"),
        ("a roof repair", "roofing work"),
        ("A roof repair", "Roofing work"),
        ("for roof repair", "for roofing"),
        ("For roof repair", "For roofing"),
        ("Roof repairs", "Roofing work"),
        ("roof repairs", "roofing work"),
        ("Roof Repair", "roofing"),
        ("roof repair", "roofing work"),
        ("gutter protection are", "gutter protection is"),
        ("Gutter Protection are", "Gutter Protection is"),
        ("windows and doors and doors", "windows and doors"),
        ("Windows and Doors and Doors", "Windows and Doors"),
    )
    for old, new in replacements:
        text = text.replace(old, new)
    return text


def scrub_tree(value):
    if isinstance(value, str):
        return scrub(value)
    if isinstance(value, list):
        return [scrub_tree(item) for item in value]
    if isinstance(value, dict):
        return {key: scrub_tree(item) for key, item in value.items()}
    return value


META_DETAILS = {
    "roofing": "Get a written scope for roof replacement, including tear-off and flashing.",
    "roof-repair": "Request an estimate for leaks, loose shingles, or damaged flashing.",
    "siding": "Get a written estimate that covers siding, trim, and wall preparation.",
    "windows": "Request a window and door estimate based on each opening.",
    "gutters": "Get an estimate for gutter runs, outlets, and downspouts.",
    "gutter-protection": "Ask which gutter protection fits your roof edge and existing gutters.",
}


def meta_description(name: str, service: str | None = None) -> str:
    if service:
        label = "window and door replacement" if service == "windows" else (
            "gutter protection" if service == "gutter-protection" else service.replace("-", " ")
        )
        description = f"Request {label} in {name}, PA. {META_DETAILS[service]}"
    else:
        description = f"Get a written estimate for roofing, siding, windows, or gutters in {name}, PA."
    if len(description) > 155:
        raise SystemExit(f"Meta description exceeds 155 characters: {description}")
    return description


def load_copy() -> dict:
    if not COPY_PATH.exists():
        raise SystemExit("missing scripts/data/local_copy.json; run python3 scripts/compose_local.py")
    return json.loads(COPY_PATH.read_text())["towns"]


def build_town(raw: dict, copy: dict) -> dict:
    county = COUNTIES[raw["county"]]
    paras = paragraphs(raw["town"])
    cumberland = raw["county"] == "cumberland"
    meta_place = f"{raw['name']}, {county['name']}" if cumberland else raw["name"]
    town_article = [*paras, copy["answer"], copy["riskLead"]] if cumberland else paras
    if raw.get("research"):
        town_article = [*paras, copy["answer"], *(p for section in copy["localSections"] for p in section["paragraphs"])]
    if wc(" ".join(town_article)) < 120:
        raise SystemExit(f"{raw['slug']} town copy is under 120 words")
    hook = raw.get("hook", raw["name"])
    metadata = raw.get("meta") or {}
    services = {}
    for key, label, slug in SERVICES:
        body = paragraphs(raw[key])
        extra = copy["services"][slug]
        service_article = [*body, extra["answer"]] if cumberland else body
        if raw.get("research"):
            service_article = [*body, extra["answer"]]
        if wc(" ".join(service_article)) < 80:
            raise SystemExit(f"{raw['slug']} {key} copy is under 80 words")
        services[slug] = {
            "label": label,
            "slug": slug,
            "h1": f"{label} on houses in {raw['name']}",
            "metaTitle": f"{label} in {raw['name']}, PA",
            "metaDescription": metadata.get(key) or meta_description(meta_place, slug),
            "paragraphs": body,
            "faqs": extra["faqs"],
            "answer": extra["answer"],
            "priceNote": extra["priceNote"],
        }
    return {
        **({"researched": True} if raw.get("research") else {}),
        "slug": raw["slug"],
        "name": raw["name"],
        "county": raw["county"],
        "countySlug": county["slug"],
        "countyName": county["name"],
        "kind": raw["kind"],
        "zips": raw["zips"],
        "neighbors": raw["neighbors"],
        "hook": hook,
        "h1": raw.get("h1") or f"Roofs, walls, and water on houses in {raw['name']}",
        "metaTitle": f"Exterior work in {raw['name']}, {county['name']}",
        "metaDescription": metadata.get("town") or meta_description(meta_place),
        "paragraphs": paras,
        "services": services,
        "riskLead": copy["riskLead"],
        "answer": copy["answer"],
        "localSections": copy["localSections"],
        "faqs": copy["faqs"],
        "sources": copy["sources"],
    }


def assign_photo_indices(towns: list[dict]) -> None:
    """Keep linked neighbors on different photos across the five-image rotations."""
    adjacency = {town["slug"]: set(town["neighbors"]) for town in towns}
    for town in towns:
        for neighbor in town["neighbors"]:
            adjacency[neighbor].add(town["slug"])
    assigned = {"harrisburg-pa": 0}
    remaining = set(adjacency) - assigned.keys()
    usage = [1, 0, 0, 0, 0]
    while remaining:
        def rank(slug: str) -> tuple:
            used = {assigned[adjacent] for adjacent in adjacency[slug] if adjacent in assigned}
            return (-len(used), -len(adjacency[slug]), slug)

        slug = min(remaining, key=rank)
        blocked = {assigned[adjacent] for adjacent in adjacency[slug] if adjacent in assigned}
        available = set(range(len(usage))) - blocked
        if not available:
            raise ValueError(f"More photo choices needed for {slug}")
        choice = min(available, key=lambda index: (usage[index], index))
        assigned[slug] = choice
        usage[choice] += 1
        remaining.remove(slug)
    for town in towns:
        town["photoIndex"] = assigned[town["slug"]]


def main() -> None:
    raws = LANCASTER + LANCASTER_REST + CHESTER + DELAWARE + YORK + YORK_EXTENSION + CUMBERLAND + DAUPHIN + ADAMS + FRANKLIN + LEBANON
    copy = load_copy()
    missing = [raw["slug"] for raw in raws if raw["slug"] not in copy]
    if missing:
        raise SystemExit(f"local copy missing {missing[:5]}")
    towns = [build_town(raw, copy[raw["slug"]]) for raw in raws]
    slugs = [t["slug"] for t in towns]
    if len(slugs) != len(set(slugs)):
        raise SystemExit("duplicate town slug")
    by_county: dict[str, list] = {k: [] for k in COUNTIES}
    known = set(slugs)
    for t in towns:
        by_county[t["county"]].append(t["slug"])
        for n in t["neighbors"]:
            if n not in known:
                raise SystemExit(f"{t['slug']} missing neighbor {n}")
    expected = {"lancaster": 68, "chester": 24, "delaware": 9, "cumberland": 37, "dauphin": 38, "york": 77, "adams": 6, "franklin": 5, "lebanon": 7}
    for key, count in expected.items():
        if len(by_county[key]) != count:
            raise SystemExit(f"{key} has {len(by_county[key])}, expected {count}")
    coverage_slugs = {raw["slug"] for raw in raws if raw.get("meta")}
    legacy_towns = [town for town in towns if town["slug"] not in coverage_slugs]
    assign_photo_indices(legacy_towns)
    photo_indices = {town["slug"]: town["photoIndex"] for town in legacy_towns}
    for town in towns:
        if town["slug"] not in coverage_slugs:
            continue
        used = {photo_indices[neighbor] for neighbor in town["neighbors"] if neighbor in photo_indices}
        rotation = sum(town["slug"].encode("ascii")) % 5
        town["photoIndex"] = next((index for offset in range(5) if (index := (rotation + offset) % 5) not in used), rotation)
        photo_indices[town["slug"]] = town["photoIndex"]
    out_dir = ROOT / "src" / "content" / "generated"
    out_dir.mkdir(parents=True, exist_ok=True)
    payload = {
        "counties": [
            {"key": key, **val, "towns": by_county[key]} for key, val in COUNTIES.items()
        ],
        "towns": towns,
        "services": [
            {"key": key, "label": label, "slug": slug} for key, label, slug in SERVICES
        ],
    }
    payload = scrub_tree(payload)
    dest = out_dir / "areas.json"
    dest.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n")
    for key, slugs in by_county.items():
        print(f"{key}: {len(slugs)} town pages, {len(slugs) * len(SERVICES)} town × service pages")
    print(
        f"wrote {dest} towns={len(towns)} "
        f"york={len(by_county['york'])} cumberland={len(by_county['cumberland'])} "
        f"town_service={len(towns) * len(SERVICES)}"
    )


if __name__ == "__main__":
    main()
