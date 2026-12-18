"""Section 50.1: the creek shots beside the locked design screens 13 to 15 (docs/design/panjim48/).
Usage: python3 tools/section50/sheet.py <size tag, e.g. 1920x1080>"""
import sys
from PIL import Image, ImageDraw

tag = sys.argv[1] if len(sys.argv) > 1 else "1920x1080"
d = "docs/qa/section50"
pairs = [
    ("13_DredgeCard.jpg", f"50_1_creek_choked_{tag}.png", "choked"),
    ("13_DredgeCard.jpg", f"50_1_creek_hovered_{tag}.png", "hovered"),
    ("13_DredgeCard.jpg", f"50_1_creek_card_{tag}.png", "card (a click on the channel)"),
    ("14_Dredging.jpg", f"50_1_creek_dredging_a_{tag}.png", "dredging"),
    ("15_CreekClean.jpg", f"50_1_creek_clean_{tag}.png", "clean"),
]
W = 900
rows = []
for ref, shot, label in pairs:
    a = Image.open(f"docs/design/panjim48/{ref}").convert("RGB")
    b = Image.open(f"{d}/{shot}").convert("RGB")
    a = a.resize((W, int(a.height * W / a.width)))
    b = b.resize((W, int(b.height * W / b.width)))
    h = max(a.height, b.height) + 28
    row = Image.new("RGB", (W * 2 + 12, h), "white")
    row.paste(a, (0, 28))
    row.paste(b, (W + 12, 28))
    dr = ImageDraw.Draw(row)
    dr.text((6, 6), f"design {ref}", fill="black")
    dr.text((W + 18, 6), f"Section 50.1: {label} ({tag})", fill="black")
    rows.append(row)
sheet = Image.new("RGB", (rows[0].width, sum(r.height for r in rows)), "white")
y = 0
for r in rows:
    sheet.paste(r, (0, y))
    y += r.height
sheet.save(f"{d}/50_1_creek_beside_design_{tag}.jpg", quality=82)
print("saved", sheet.size)
