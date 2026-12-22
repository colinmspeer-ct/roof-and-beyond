"""Write a Roof & Beyond measurement PDF."""

from __future__ import annotations

from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas


def feet_inches(feet: float) -> str:
    inches = int(round(feet * 12.0))
    return f"{inches // 12}ft {inches % 12}in"


def write_report(path: str, m: dict, comparison: list[tuple[str, str, str]] | None = None) -> None:
    c = canvas.Canvas(path, pagesize=letter)
    width, height = letter

    def header(title: str, page: int, pages: int) -> None:
        c.setFillColorRGB(0.01, 0.12, 0.30)
        c.rect(0, height - 36, width, 36, fill=1, stroke=0)
        c.setFillColorRGB(0.98, 0.52, 0.15)
        c.rect(0, height - 40, width, 4, fill=1, stroke=0)
        c.setFillColorRGB(1, 1, 1)
        c.setFont("Times-Bold", 11)
        c.drawString(36, height - 24, "ROOF & BEYOND")
        c.setFillColorRGB(0.08, 0.14, 0.24)
        c.setFont("Times-Bold", 16)
        c.drawString(36, height - 68, title)
        c.setFont("Times-Roman", 11)
        c.drawString(36, height - 86, m["address"])
        c.setFillColorRGB(0.01, 0.12, 0.30)
        c.rect(0, 0, width, 28, fill=1, stroke=0)
        c.setFillColorRGB(1, 1, 1)
        c.setFont("Times-Roman", 8)
        c.drawString(36, 12, "Roof & Beyond  ·  roofnbeyond.com  ·  63 War Trophy Lane, Media, PA 19063")
        c.drawRightString(width - 36, 12, f"{page} / {pages}")

    # Page 1 summary
    header("Roof report", 1, 3)
    c.setFillColorRGB(0.08, 0.14, 0.24)
    c.setFont("Times-Bold", 28)
    c.drawString(36, height - 150, f"{m['area_sqft']:,}")
    c.setFont("Times-Roman", 12)
    c.drawString(130, height - 142, "sqft")
    c.setFont("Times-Bold", 28)
    c.drawString(36, height - 190, str(m["facets"]))
    c.setFont("Times-Roman", 12)
    c.drawString(70, height - 182, "facets")
    c.setFont("Times-Bold", 28)
    c.drawString(36, height - 230, m["pitch"])
    c.setFont("Times-Roman", 12)
    c.drawString(100, height - 222, "predominant pitch")
    c.setFillColorRGB(0.08, 0.14, 0.24)
    c.setFont("Times-Roman", 11)
    y = height - 280
    lines = [
        f"{m['imagery']}. Lengths and areas are calculated from the corrected roof outline.",
        "The west wing omitted by the earlier trace is included. Estimates are for ordering.",
        "Measure flashings on site before you buy.",
        "",
        f"Plan area {m['plan_sqft']:,} sqft. Pitched area {m['area_sqft']:,} sqft ({m['squares']} squares).",
        f"Eaves {feet_inches(m['eaves_ft'])}   Rakes {feet_inches(m['rakes_ft'])}   Ridges {feet_inches(m['ridges_ft'])}",
        f"Wall flashing {feet_inches(m['wall_ft'])}   Step flashing {feet_inches(m['step_ft'])}",
    ]
    for line in lines:
        c.drawString(36, y, line)
        y -= 16
    c.showPage()

    # Page 2 measurements
    header("Measurements", 2, 3)
    rows = [
        ("Total roof area", f"{m['area_sqft']:,} sqft"),
        ("Plan area", f"{m['plan_sqft']:,} sqft"),
        ("Predominant pitch", m["pitch"]),
        ("Facets", str(m["facets"])),
        ("Eaves", feet_inches(m["eaves_ft"])),
        ("Rakes", feet_inches(m["rakes_ft"])),
        ("Ridges", feet_inches(m["ridges_ft"])),
        ("Hips", feet_inches(m["hips_ft"])),
        ("Valleys", feet_inches(m["valleys_ft"])),
        ("Wall flashing", feet_inches(m["wall_ft"])),
        ("Step flashing", feet_inches(m["step_ft"])),
        ("Eaves + rakes", feet_inches(m["eaves_ft"] + m["rakes_ft"])),
    ]
    y = height - 120
    c.setFillColorRGB(0.08, 0.14, 0.24)
    c.setFont("Times-Roman", 11)
    for label, value in rows:
        c.drawString(48, y, label)
        c.drawRightString(width - 48, y, value)
        y -= 18

    # Outline sketch sits below the table so it cannot cover the numbers.
    ox, oy, scale = 210, 78, 1.15
    pts = m["outline"]
    c.setStrokeColorRGB(0.85, 0.35, 0.05)
    c.setFillColorRGB(0.78, 0.84, 0.90)
    c.setLineWidth(1.5)
    path = c.beginPath()
    path.moveTo(ox + (pts[0][0] - 340) * scale, oy + (560 - pts[0][1]) * scale)
    for x, ypx in pts[1:]:
        path.lineTo(ox + (x - 340) * scale, oy + (560 - ypx) * scale)
    path.close()
    c.drawPath(path, fill=1, stroke=1)
    c.setFillColorRGB(0.08, 0.14, 0.24)
    c.setFont("Times-Roman", 9)
    c.drawString(48, 58, "Outline includes the west wing. North is up.")
    c.showPage()

    # Page 3 comparison and waste
    header("Report summary", 3, 3)
    y = height - 120
    c.setFillColorRGB(0.08, 0.14, 0.24)
    c.setFont("Times-Bold", 12)
    c.drawString(36, y, "Waste guide")
    y -= 20
    c.setFont("Times-Roman", 10)
    base = m["area_sqft"]
    for pct in (0, 10, 12, 15, 17, 20, 22):
        sqft = int(round(base * (1 + pct / 100.0)))
        c.drawString(48, y, f"{pct}%   {sqft:,} sqft   {sqft/100:.1f} squares")
        y -= 14
    if comparison:
        y -= 16
        c.setFont("Times-Bold", 12)
        c.drawString(36, y, "Comparison with Roofr")
        y -= 18
        c.setFont("Times-Bold", 9)
        c.drawString(36, y, "Measurement")
        c.drawString(200, y, "Roofr")
        c.drawString(320, y, "Corrected report")
        y -= 14
        c.setFont("Times-Roman", 9)
        for label, roofr, ours in comparison:
            c.drawString(36, y, label)
            c.drawString(200, y, roofr)
            c.drawString(320, y, ours)
            y -= 13
    c.setFont("Times-Roman", 8)
    c.drawString(36, 48, "Prepared for ordering. Confirm flashings and pitch on site.")
    c.save()
