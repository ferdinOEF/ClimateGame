"""Section 43.1: a top down picture of the creek strip, coloured by tile kind (docs/qa/section43/strip.png).

    python3 tools/festa/stripPicture.py
Blue: the middle ("creek", desilt). Jade: the sides ("bank", mangroves or a wall). Red outline: a gap (a hex beside the
middle that holds a home, or overlaps the Festa ground). Yellow: khazan land. Magenta: the Festa ground triangle.
"""
import json, math, os
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..")
s = json.load(open(os.path.join(ROOT, "public/festa/scene.json")))
bg = Image.open(os.path.join(ROOT, "public/festa/ground.jpg")).convert("RGB")
sc = bg.width / (s["W"] * s["PX"])
R = 28 / math.sqrt(3)
ROWH = R * 1.5
def rc(x, z):
    r = round(z / ROWH)
    return r, round((x - (r % 2) * 14) / 28)
def nbs(r, c):
    if r % 2 == 0:
        return [(r, c - 1), (r, c + 1), (r - 1, c - 1), (r - 1, c), (r + 1, c - 1), (r + 1, c)]
    return [(r, c - 1), (r, c + 1), (r - 1, c), (r - 1, c + 1), (r + 1, c), (r + 1, c + 1)]
def centre(r, c):
    return c * 28 + (r % 2) * 14, r * ROWH
def hexpts(x, z):
    return [((x + R * math.cos(math.radians(60 * i - 30))) * sc, (z + R * math.sin(math.radians(60 * i - 30))) * sc) for i in range(6)]
types = {rc(x, z): t for x, z, t in s["tiles"]}
creek = {k for k, t in types.items() if t == "creek"}
im = bg.copy()
d = ImageDraw.Draw(im, "RGBA")
COL = {"creek": (40, 110, 255, 220), "bank": (20, 190, 140, 210), "khazan": (230, 200, 40, 70), "plaza": (230, 230, 230, 110)}
for k, t in types.items():
    if t in COL:
        d.polygon(hexpts(*centre(*k)), fill=COL[t], outline=(0, 0, 0, 140))
gaps = sorted({nb for k in creek for nb in nbs(*k) if nb not in creek and types.get(nb) != "bank"})
for g in gaps:
    d.polygon(hexpts(*centre(*g)), outline=(255, 40, 40, 255), width=3)
for b in s["buildings"]:
    d.rectangle([(b[0] - 2.5) * sc, (b[1] - 2.5) * sc, (b[0] + 2.5) * sc, (b[1] + 2.5) * sc], fill=(120, 40, 30, 170))
d.line([(a * sc, b * sc) for a, b in s["creek"]], fill=(255, 255, 255, 200), width=1)
d.polygon([(a * sc, b * sc) for a, b in s["fest"]["tri"]], outline=(255, 0, 255, 255), width=3)
im = im.crop((int(650 * sc), int(80 * sc), int(1950 * sc), int(1650 * sc)))
d = ImageDraw.Draw(im)
for i, (label, c) in enumerate([("middle: creek (desilt)", COL["creek"]), ("sides: bank (mangroves or a wall)", COL["bank"]), ("gap: holds a home", (255, 40, 40)), ("the Festa ground", (255, 0, 255))]):
    d.rectangle([20, 20 + i * 26, 40, 40 + i * 26], fill=c[:3])
    d.text((48, 24 + i * 26), label, fill=(255, 255, 255))
out = os.path.join(ROOT, "docs/qa/section43/strip.png")
os.makedirs(os.path.dirname(out), exist_ok=True)
im.save(out)
print("strip", {"middle": len(creek), "bank": sum(t == "bank" for t in types.values()), "gaps": [(round(centre(*g)[0]), round(centre(*g)[1])) for g in gaps]})
