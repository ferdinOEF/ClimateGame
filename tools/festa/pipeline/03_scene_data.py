"""Scene data for the Patto board 3D mockup: heights, ground texture, instances."""
import os
ROOT = os.path.dirname(os.path.abspath(__file__))
IN = os.path.join(ROOT, "inputs")
WK = os.path.join(ROOT, "work")

import json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

C = WK + "/"
O = os.path.join(ROOT, "..", "..", "..", "public", "festa") + "/"  # Section 42: the game reads these from public/festa/
import os
os.makedirs(O, exist_ok=True)
N, S, W, E = 15.5035, 15.4855, 73.8245, 73.8455
cls = np.load(C + "cls.npy")
h0 = np.load(C + "h.npy")
dc = np.load(C + "dcreek.npy")
H, Wd = cls.shape
PX = (E - W) * 111320 * math.cos(math.radians(15.495)) / Wd
PZ = (N - S) * 110574 / H
rng = np.random.default_rng(7)
gy, gx = np.mgrid[0:H, 0:Wd]


def to_grid(lat, lon):
    return (lon - W) / (E - W) * Wd, (N - lat) / (N - S) * H


# ---------------------------------------------------------------- roads + buildings from the OSM raster
osm = Image.open(IN + "/osm_patto_crop.png").convert("RGB")
oN, oS, oW, oE = 15.503, 15.487, 73.825, 73.842
SC = 3  # texture px per grid px
TW, TH = Wd * SC, H * SC
lat_t = N - (np.arange(TH) + 0.5) / TH * (N - S)
lon_t = W + (np.arange(TW) + 0.5) / TW * (E - W)
LONt, LATt = np.meshgrid(lon_t, lat_t)
ox = ((LONt - oW) / (oE - oW) * osm.width).astype(int)
oy = ((oN - LATt) / (oN - oS) * osm.height).astype(int)
ins = (ox >= 0) & (ox < osm.width) & (oy >= 0) & (oy < osm.height)
oa = np.asarray(osm).astype(int)[np.clip(oy, 0, osm.height - 1), np.clip(ox, 0, osm.width - 1)]
r, g, b = oa[..., 0], oa[..., 1], oa[..., 2]
road_t = ins & (((r > 246) & (g > 246) & (b > 240)) | ((r > 236) & (g > 242) & (b > 165) & (b < 210)) | ((r > 245) & (g > 200) & (g < 225) & (b < 180)))
road_t = ndi.binary_opening(road_t, iterations=1)
bld_t = ins & (r > 196) & (r < 225) & (g > 186) & (g < 214) & (b > 178) & (b < 206) & (r > b + 6)
green_t = ins & (g > r + 10) & (g > 200)
# down to grid
road = ndi.zoom(road_t.astype(float), 1 / SC, order=1) > 0.3
bdens = ndi.uniform_filter(ndi.zoom(bld_t.astype(float), 1 / SC, order=1), 5)
green = ndi.zoom(green_t.astype(float), 1 / SC, order=1) > 0.4
road = road[:H, :Wd]; bdens = bdens[:H, :Wd]; green = green[:H, :Wd]
road &= (cls == 0)

# ---------------------------------------------------------------- the Festa triangle
FEST = [(15.496145615357754, 73.83276800416516), (15.495638087608487, 73.83319958303032), (15.495430141851262, 73.83281189354128)]
fest_g = [to_grid(*p) for p in FEST]
fest_m = [(x * PX, y * PZ) for x, y in fest_g]
fimg = Image.new("L", (Wd, H), 0)
ImageDraw.Draw(fimg).polygon(fest_g, fill=255)
festmask = np.asarray(fimg) > 0
fest_near = ndi.binary_dilation(festmask, iterations=6)
cxg = sum(p[0] for p in fest_g) / 3; cyg = sum(p[1] for p in fest_g) / 3
# the plaza / promenade on the east bank: paved, no buildings
plaza = (cls == 0) & (dc >= 13) & (dc < 30) & (gy > 170) & (gy < 330) & (gx > 260)
plaza |= fest_near

# ---------------------------------------------------------------- heights (m, before exaggeration)
h = np.maximum(h0, 1.4).astype(np.float32)
h[cls == 1] = -2.2
h[cls == 2] = -0.6
h[cls == 3] = np.minimum(h[cls == 3], 0.7)
h[cls == 4] = np.minimum(h[cls == 4], 0.3)
h[cls == 5] = np.minimum(h[cls == 5], 0.9)
h[cls == 6] = np.minimum(h[cls == 6], 0.8)
h[(dc < 4.5)] = -1.8
h = ndi.gaussian_filter(h, 1.2)
h[plaza] = np.maximum(h[plaza], 1.8)
h.astype("<f4").tofile(O + "height.bin")

# ---------------------------------------------------------------- ground texture
def up(a):
    return np.repeat(np.repeat(a, SC, 0), SC, 1)

clsT = up(cls)
noise = rng.random((TH, TW))
n1 = ndi.gaussian_filter(noise, 2)
n2 = ndi.gaussian_filter(rng.random((TH, TW)), 10)
n1 = (n1 - n1.mean()) / n1.std(); n2 = (n2 - n2.mean()) / n2.std()
tex = np.zeros((TH, TW, 3), float)
base = {0: (150, 142, 128), 1: (34, 52, 50), 2: (40, 62, 58), 3: (38, 52, 30), 4: (104, 90, 66), 5: (78, 94, 56), 6: (92, 106, 60)}
for k, c in base.items():
    tex[clsT == k] = c
# land: mix of soil, grass and concrete
landT = clsT == 0
hT = up(h)
grassy = landT & ((n2 > 0.35) | (hT > 12) | up(green))
tex[grassy] = np.array([78, 96, 52]) + n1[grassy, None] * 6
tex[landT & ~grassy] += n1[landT & ~grassy, None] * 7
# khazan paddies: patchwork + bunds
kh = clsT == 6
patch = (ndi.zoom(rng.random((H // 8 + 1, Wd // 8 + 1)), 8 * SC, order=0)[:TH, :TW])
tex[kh] = np.stack([80 + patch[kh] * 34, 96 + patch[kh] * 30, 52 + patch[kh] * 16], -1)
bund = kh & (((np.arange(TW)[None, :] + 0 * np.arange(TH)[:, None]) % (24 * SC) < 2) | ((np.arange(TH)[:, None] + 0 * np.arange(TW)[None, :]) % (24 * SC) < 2))
tex[bund] = (122, 108, 80)
tex[clsT == 4] += n1[clsT == 4, None] * 6
tex[clsT == 3] += n1[clsT == 3, None] * 5
# plaza paving and the festival ground
plT = up(plaza)
tex[plT] = np.array([176, 170, 160]) + n1[plT, None] * 4
wave = (np.sin(np.arange(TW)[None, :] * 0.35 + np.sin(np.arange(TH)[:, None] * 0.12) * 3) > 0.6)
fT = up(festmask)
tex[fT] = (150, 146, 140)
tex[fT & wave] = (122, 120, 116)
# roads
rT = up(road)
tex[rT] = np.array([96, 96, 94]) + n1[rT, None] * 3
tex = np.clip(tex, 0, 255).astype(np.uint8)
im = Image.fromarray(tex).filter(ImageFilter.GaussianBlur(0.6))
im.save(O + "ground.jpg", quality=90)

# ---------------------------------------------------------------- instances
def hm(x, z):
    gxx, gzz = int(min(Wd - 1, max(0, x / PX))), int(min(H - 1, max(0, z / PZ)))
    return float(h[gzz, gxx])

blocked = (cls != 0) | plaza | road
buildings = []
WALLS_F = ["#e9c46a", "#d9a441", "#6fa3c7", "#f2efe6", "#e07a5f", "#9cc5a1", "#c9b7e0", "#f4e3b2"]
WALLS_P = ["#e8e6e1", "#d8d5ce", "#c9ccd1", "#efe9dd", "#b8bec6"]
occ = np.zeros((H, Wd), bool)
def place(step, zone, prob, size, height, roof, walls, roofcols):
    for y in range(0, H, step):
        for x in range(0, Wd, step):
            jx, jy = x + rng.integers(0, step), y + rng.integers(0, step)
            if jx >= Wd or jy >= H or not zone[jy, jx] or blocked[jy, jx] or occ[jy, jx]:
                continue
            if rng.random() > prob:
                continue
            w = rng.uniform(*size); d = rng.uniform(*size) * rng.uniform(0.8, 1.3)
            r0 = int(max(w, d) / PX / 2) + 1
            y0, y1, x0, x1 = max(0, jy - r0), min(H, jy + r0), max(0, jx - r0), min(Wd, jx + r0)
            if blocked[y0:y1, x0:x1].mean() > 0.5 or occ[y0:y1, x0:x1].any():
                continue
            occ[y0:y1, x0:x1] = True
            X, Z = jx * PX, jy * PZ
            ht = rng.uniform(*height)
            if roof == "flat" and rng.random() < 0.12:
                ht = rng.uniform(height[1], height[1] + 9)  # a few taller office blocks
            buildings.append([round(X, 1), round(Z, 1), round(w, 1), round(d, 1), round(ht, 1),
                              round(float(rng.choice([0, 0, math.pi / 2, rng.uniform(-0.3, 0.3)])), 2), roof,
                              str(rng.choice(walls)), str(rng.choice(roofcols)), round(hm(X, Z), 2),
                              ("house" if roof == "hip" else str(rng.choice(["office", "office", "band", "glass", "podium"])))])

west = gx < (np.interp(gy, [0, 200, 330, 630], [330, 268, 285, 300]))
patto = (~west) & (gy > 110) & (gy < 400) & (gx < 480) & (dc > 13)
ne = (~west) & ~patto
fontainhas = west & (h < 14)
altinho = west & (h >= 14)
# Patto landmarks, from published coordinates: Krishnadas Shama Goa State Central Library (15.494074, 73.833078;
# Wikipedia; six floors, 12,100 m2 built up: centrallibrary.goa.gov.in) and the Goa State Museum, the former EDC complex
# (15.49294, 73.83326; Wikivoyage). Footprints and heights are estimates from those figures.
LANDMARKS = [("library", 15.494074, 73.833078, 58, 38, 27, 0.18), ("museum", 15.49294, 73.83326, 62, 44, 16, 0.18)]
landmarks = []
for name, la, lo, w, d, ht, rot in LANDMARKS:
    gxl, gyl = to_grid(la, lo)
    X, Z = gxl * PX, gyl * PZ
    r0 = int(max(w, d) / PX / 2) + 3
    occ[max(0, int(gyl) - r0):int(gyl) + r0, max(0, int(gxl) - r0):int(gxl) + r0] = True
    landmarks.append([round(X, 1), round(Z, 1), w, d, ht, rot, name, round(hm(X, Z), 2)])
print("landmarks", landmarks)
place(7, patto, 0.42, (16, 40), (9, 22), "flat", WALLS_P + ["#cdbfa6", "#9fb4c7", "#d6c7b0"], ["#d9d9d4", "#bfc3c7", "#e4e1da", "#9aa3ab", "#b9a98f"])
place(3, fontainhas, 0.97, (6, 11), (5, 9), "hip", WALLS_F, ["#9c4a32", "#8e4029", "#a85a3c", "#7d3a26", "#b0663f", "#6f6a66"])
place(3, altinho, 0.6, (7, 12), (5, 8), "hip", WALLS_F, ["#9c4a32", "#8e4029", "#a85a3c", "#7d3a26"])
place(7, ne & (cls == 0) & (h > 2.5), 0.25, (10, 22), (6, 12), "flat", WALLS_P, ["#d9d9d4", "#bfc3c7"])
print("buildings", len(buildings))

mangroves = []
mm = np.argwhere(cls == 3)
for y, x in mm[rng.random(len(mm)) < 0.5]:
    X, Z = (x + rng.random()) * PX, (y + rng.random()) * PZ
    mangroves.append([round(X, 1), round(Z, 1), round(float(rng.uniform(1.6, 3.4)), 2)])
scrub = []
ss = np.argwhere((cls == 5) | (cls == 4) & (rng.random((H, Wd)) < 0.08))
for y, x in ss[rng.random(len(ss)) < 0.12]:
    scrub.append([round((x + rng.random()) * PX, 1), round((y + rng.random()) * PZ, 1), round(float(rng.uniform(0.8, 1.8)), 2)])
trees = []
tz = np.argwhere((cls == 0) & ~blocked & ~occ)
for y, x in tz[rng.random(len(tz)) < 0.035 + 0.0]:
    p = 0.9 if (h[y, x] > 12 or green[y, x]) else 0.35
    if rng.random() < p:
        X, Z = (x + rng.random()) * PX, (y + rng.random()) * PZ
        trees.append([round(X, 1), round(Z, 1), round(float(rng.uniform(2.5, 5.5)), 2), int(rng.random() < 0.45), round(hm(X, Z), 2)])
# promenade trees along the plaza bank
for y, x in np.argwhere(plaza & ~fest_near)[::23]:
    X, Z = x * PX, y * PZ
    trees.append([round(X, 1), round(Z, 1), round(float(rng.uniform(3, 5)), 2), 0, round(hm(X, Z), 2)])
print("mangroves", len(mangroves), "trees", len(trees), "scrub", len(scrub))

# cars along roads, aligned with the road
rd = road.astype(float)
sy, sx = ndi.sobel(ndi.gaussian_filter(rd, 1.5), 0), ndi.sobel(ndi.gaussian_filter(rd, 1.5), 1)
Jxx, Jyy, Jxy = ndi.gaussian_filter(sx * sx, 3), ndi.gaussian_filter(sy * sy, 3), ndi.gaussian_filter(sx * sy, 3)
ang = 0.5 * np.arctan2(2 * Jxy, Jxx - Jyy) + math.pi / 2
cars = []
rp = np.argwhere(road)
near_f = np.hypot(rp[:, 1] - cxg, rp[:, 0] - cyg)
pick = rng.random(len(rp)) < np.where(near_f < 90, 0.06, 0.012)
CARC = ["#f2f2f2", "#c0c4c8", "#1d1f22", "#b3261e", "#2e5aa8", "#e8e2d0", "#7a7f86", "#f2c230"]
for y, x in rp[pick]:
    X, Z = x * PX, y * PZ
    cars.append([round(X, 1), round(Z, 1), round(float(ang[y, x]), 2), str(rng.choice(CARC)), round(hm(X, Z), 2), int(rng.random() < 0.18)])
print("cars", len(cars))

# the Festa: crowd, stalls, lights
def in_tri(px_, pz_):
    (x1, z1), (x2, z2), (x3, z3) = fest_m
    d = (z2 - z3) * (x1 - x3) + (x3 - x2) * (z1 - z3)
    a = ((z2 - z3) * (px_ - x3) + (x3 - x2) * (pz_ - z3)) / d
    b_ = ((z3 - z1) * (px_ - x3) + (x1 - x3) * (pz_ - z3)) / d
    return a > 0.04 and b_ > 0.04 and 1 - a - b_ > 0.04

xs = [p[0] for p in fest_m]; zs = [p[1] for p in fest_m]
people = []
CLOTH = ["#e63946", "#f4a261", "#2a9d8f", "#e9c46a", "#ffffff", "#264653", "#d62828", "#8ecae6", "#ff70a6", "#70d6ff", "#ffd670", "#9b5de5"]
stage = (fest_m[1][0] - 6, fest_m[1][1] - 3)
while len(people) < 420:
    X, Z = rng.uniform(min(xs), max(xs)), rng.uniform(min(zs), max(zs))
    if in_tri(X, Z):
        dance = math.hypot(X - stage[0], Z - stage[1]) < 26
        people.append([round(X, 2), round(Z, 2), round(float(rng.uniform(0, 6.28)), 2), str(rng.choice(CLOTH)), int(dance and rng.random() < 0.8), round(float(rng.uniform(1.5, 1.85)), 2)])
# people strolling on the promenade
pw = np.argwhere(plaza & ~festmask)
for y, x in pw[rng.random(len(pw)) < 0.05][:160]:
    people.append([round(x * PX + rng.random() * 2, 2), round(y * PZ + rng.random() * 2, 2), round(float(rng.uniform(0, 6.28)), 2), str(rng.choice(CLOTH)), 0, round(float(rng.uniform(1.5, 1.85)), 2)])
# stalls along the two long edges
stalls = []
def along(a, b, n, inset):
    out = []
    for i in range(n):
        t = (i + 0.5) / n
        x = a[0] + (b[0] - a[0]) * t; z = a[1] + (b[1] - a[1]) * t
        x += (cxg * PX - x) * inset; z += (cyg * PZ - z) * inset
        out.append((x, z, math.atan2(b[1] - a[1], b[0] - a[0])))
    return out
for x, z, a in along(fest_m[0], fest_m[2], 7, 0.12) + along(fest_m[2], fest_m[1], 6, 0.12):
    stalls.append([round(x, 2), round(z, 2), round(a, 2), str(rng.choice(["#e63946", "#2a9d8f", "#f4a261", "#9b5de5", "#e9c46a", "#3a86ff"]))])
fest = {"tri": fest_m, "stage": stage, "centre": (cxg * PX, cyg * PZ), "h": hm(cxg * PX, cyg * PZ)}
# a poder on his cycle, on Rua de Ourem opposite the plaza, plus a few more cyclists
poder = []
for y, x in np.argwhere(road & west & (abs(gy - cyg) < 40) & (abs(gx - cxg) < 60))[::40][:3]:
    poder.append([round(x * PX, 1), round(y * PZ, 1), round(float(ang[y, x]), 2), round(hm(x * PX, y * PZ), 2)])

# ---------------------------------------------------------------- hex grid over the play zone (28 m across)
ACROSS = 28.0
Rh = ACROSS / math.sqrt(3)
play = ((dc < 40) & (gy > 90)) | ((~west) & (h < 3.6) & (cls != 1) & (gy > 110)) | (cls == 6) | (cls == 5)
play &= ~((cls == 1) & (dc > 6))
# Section 43.1: the creek strip, for the creek's whole length in the play zone (the traced centre line runs from its
# mouth at the Mandovi to its end). The middle: a continuous chain of hexes, one per step, along the centre line
# ("creek", desilt). Either side: every hex that touches a middle tile and is not one ("bank", mangroves or a wall),
# except a hex that overlaps the Festa ground triangle or holds a home (a building's centre inside it).
ROWH = Rh * 1.5
def hex_centre(r, c):
    return c * ACROSS + (r % 2) * ACROSS / 2, r * ROWH
def hex_of(x, z):
    best = None
    r0 = int(round(z / ROWH))
    for r in (r0 - 1, r0, r0 + 1):
        c0 = int(round((x - (r % 2) * ACROSS / 2) / ACROSS))
        for c in (c0 - 1, c0, c0 + 1):
            xc, zc = hex_centre(r, c)
            d = (x - xc) ** 2 + (z - zc) ** 2
            if best is None or d < best[0]:
                best = (d, (r, c))
    return best[1]
def hex_neighbours(r, c):
    if r % 2 == 0:
        return [(r, c - 1), (r, c + 1), (r - 1, c - 1), (r - 1, c), (r + 1, c - 1), (r + 1, c)]
    return [(r, c - 1), (r, c + 1), (r - 1, c), (r - 1, c + 1), (r + 1, c), (r + 1, c + 1)]
def hex_pts(xc, zc, k=1.0):
    return [(xc + k * Rh * math.cos(math.radians(60 * i - 30)), zc + k * Rh * math.sin(math.radians(60 * i - 30))) for i in range(6)]
creek_m = [(x * PX, y * PZ) for x, y in json.load(open(C + "creek_grid.json"))]
chain = []
for (ax, az), (bx, bz) in zip(creek_m, creek_m[1:]):
    n = max(1, int(math.hypot(bx - ax, bz - az)))
    for i in range(n + 1):
        hx = hex_of(ax + (bx - ax) * i / n, az + (bz - az) * i / n)
        if chain and chain[-1] == hx:
            continue
        if hx in chain:  # a loop back: cut it out
            chain = chain[: chain.index(hx) + 1]
            continue
        chain.append(hx)
# One per step: drop a middle hex whose two chain neighbours already touch (the line ran along a hex edge).
changed = True
while changed:
    changed = False
    for i in range(1, len(chain) - 1):
        if chain[i + 1] in hex_neighbours(*chain[i - 1]):
            del chain[i]
            changed = True
            break
for a_, b_ in zip(chain, chain[1:]):
    assert b_ in hex_neighbours(*a_), "the creek chain is broken"
chain_set = set(chain)
def overlaps_fest(xc, zc):
    pts = [(xc, zc)] + hex_pts(xc, zc) + hex_pts(xc, zc, 0.5)
    if any(in_tri_any(px_, pz_) for px_, pz_ in pts):
        return True
    return any(point_in_hex(px_, pz_, xc, zc) for px_, pz_ in fest_m)
def in_tri_any(px_, pz_):
    (x1, z1), (x2, z2), (x3, z3) = fest_m
    d = (z2 - z3) * (x1 - x3) + (x3 - x2) * (z1 - z3)
    a = ((z2 - z3) * (px_ - x3) + (x3 - x2) * (pz_ - z3)) / d
    b_ = ((z3 - z1) * (px_ - x3) + (x1 - x3) * (pz_ - z3)) / d
    return a >= 0 and b_ >= 0 and 1 - a - b_ >= 0
def point_in_hex(px_, pz_, xc, zc):
    return hex_of(px_, pz_) == hex_of(xc, zc)
centres = {}
for bd in buildings:
    centres.setdefault(hex_of(bd[0], bd[1]), []).append(bd)
bank_set = set()
gaps = []
for hx in chain:
    for nb in hex_neighbours(*hx):
        if nb in chain_set or nb in bank_set:
            continue
        xc, zc = hex_centre(*nb)
        if overlaps_fest(xc, zc):
            gaps.append(("festa", nb))
        elif nb in centres:
            gaps.append(("home", nb))
        else:
            bank_set.add(nb)
gaps = sorted(set(gaps))
print("creek strip: middle", len(chain), "bank", len(bank_set), "gaps", [(k, [round(v) for v in hex_centre(*h)]) for k, h in gaps])
segs = set()
tiles = []
row = 0
while row * ROWH < H * PZ:
    zc = row * ROWH
    col = 0
    while col * ACROSS < Wd * PX:
        xc = col * ACROSS + (row % 2) * ACROSS / 2
        gxx, gzz = int(xc / PX), int(zc / PZ)
        strip = (row, col) in chain_set or (row, col) in bank_set
        if 0 <= gxx < Wd and 0 <= gzz < H and (play[gzz, gxx] or strip):
            if (row, col) in chain_set:
                t = "creek"
            elif (row, col) in bank_set:
                t = "bank"
            else:
                t = ["land", "water", "pond", "mangrove", "marsh", "marsh", "khazan"][cls[gzz, gxx]]  # a mud tile off the strip reads as marsh
                if festmask[gzz, gxx] or (plaza[gzz, gxx] and dc[gzz, gxx] < 30) or ("festa", (row, col)) in gaps:
                    t = "plaza"
            tiles.append([round(xc, 1), round(zc, 1), t])
            pts = [(round(xc + Rh * math.cos(math.radians(60 * i - 30)), 1), round(zc + Rh * math.sin(math.radians(60 * i - 30)), 1)) for i in range(6)]
            for i in range(6):
                a_, b_ = pts[i], pts[(i + 1) % 6]
                segs.add((min(a_, b_), max(a_, b_)))
        col += 1
    row += 1
lines = [[a[0], a[1], b[0], b[1], round(hm(a[0], a[1]), 2), round(hm(b[0], b[1]), 2)] for a, b in segs]
tc = {}
for t in tiles:
    tc[t[2]] = tc.get(t[2], 0) + 1
print("tiles", len(tiles), tc)

# ---------------------------------------------------------------- Section 44.3: the bank tops
# On each side of the creek, the line where the mud bank meets dry land: walking out from the creek's centre line, square
# to it, the first ground at BANK_TOP_MIN or above that is not water, pond, mangrove or mud (classes 1 to 4). A wall
# stands on this line. Sides as the game's creekSide: walking the centre line from the Mandovi (north) to its end, side
# +1 is on the right hand, which is the west bank. The line is cut where it would run under a building (its largest
# possible footprint, plus BANK_TOP_CLEAR), and where no dry ground lies within BANK_TOP_REACH.
BANK_TOP_MIN = 1.0      # m: dry ground starts here
BANK_TOP_STEP = 4.0     # m between points along the creek
BANK_TOP_REACH = 90.0   # m: the farthest out from the centre line a bank top may be
BANK_TOP_CLEAR = 1.5    # m kept clear of a building's footprint
def dry_at(x, z):
    gxx, gzz = int(round(x / PX)), int(round(z / PZ))
    if not (0 <= gxx < Wd and 0 <= gzz < H):
        return None
    return cls[gzz, gxx] not in (1, 2, 3, 4) and h[gzz, gxx] >= BANK_TOP_MIN
def under_building(x, z):
    for b in near_buildings(x, z):
        w, d = b[2], b[3]
        grow = 1.35 if b[6] == "hip" else 1.12 if b[10] == "podium" else 1.0
        c, s_ = math.cos(b[5]), math.sin(b[5])
        dx, dz = x - b[0], z - b[1]
        lx, lz = dx * c - dz * s_, dx * s_ + dz * c
        if abs(lx) <= w * grow / 2 + BANK_TOP_CLEAR and abs(lz) <= d * grow / 2 + BANK_TOP_CLEAR:
            return True
    return False
bgrid = {}
for b in buildings:
    bgrid.setdefault((int(b[0] // 50), int(b[1] // 50)), []).append(b)
def near_buildings(x, z):
    gx_, gz_ = int(x // 50), int(z // 50)
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            yield from bgrid.get((gx_ + i, gz_ + j), [])
samples = []  # (x, z, nx, nz): points along the centre line and the side +1 normal
for (ax, az), (bx, bz) in zip(creek_m, creek_m[1:]):
    L = math.hypot(bx - ax, bz - az)
    nx, nz = -(bz - az) / L, (bx - ax) / L
    n = max(1, int(L // BANK_TOP_STEP))
    for i in range(n):
        samples.append((ax + (bx - ax) * i / n, az + (bz - az) * i / n, nx, nz))
bank_top = {}
for name, sign in (("west", 1), ("east", -1)):
    offs = []
    for x, z, nx, nz in samples:
        o = None
        k = 0.5
        while k <= BANK_TOP_REACH:
            d_ = dry_at(x + sign * nx * k, z + sign * nz * k)
            if d_ is None:
                break
            if d_:
                o = k
                break
            k += 0.5
        offs.append(o)
    # a running median over five points takes out single steps of the raster
    sm = []
    for i in range(len(offs)):
        win = [v for v in offs[max(0, i - 2): i + 3] if v is not None]
        sm.append(None if offs[i] is None or not win else sorted(win)[len(win) // 2])
    runs, run = [], []
    for (x, z, nx, nz), o in zip(samples, sm):
        pt = None
        if o is not None:
            px_, pz_ = x + sign * nx * o, z + sign * nz * o
            # the smoothed point must still be on dry ground, clear of every building
            if dry_at(px_, pz_) and not under_building(px_, pz_):
                pt = [round(px_, 2), round(pz_, 2)]
        if pt is None:
            if len(run) > 1:
                runs.append(run)
            run = []
        else:
            if run and math.hypot(pt[0] - run[-1][0], pt[1] - run[-1][1]) > 3 * BANK_TOP_STEP:
                if len(run) > 1:
                    runs.append(run)
                run = []
            run.append(pt)
    if len(run) > 1:
        runs.append(run)
    bank_top[name] = runs
    print("bank top", name, "runs", len(runs), "points", sum(len(r) for r in runs))

# ---------------------------------------------------------------- Section 44.5: banks with standing mangroves
# A bank tile whose standing fringe covers most of its mud edge: of its cells that are mud or mangrove (classes 4 and
# 3), more than STANDING_SHARE are mangrove. The game reads these as tile indices (scene.json mangroveStanding).
STANDING_SHARE = 0.5
def in_hex_pt(x, z, xc, zc):
    dx, dz = abs(x - xc), abs(z - zc)
    return dx <= Rh * math.sqrt(3) / 2 and dz + dx / math.sqrt(3) <= Rh
mangrove_standing = []
for ti, (xc, zc, t) in enumerate(tiles):
    if t != "bank":
        continue
    mud = mang = 0
    for gzz in range(max(0, int((zc - Rh) / PZ)), min(H, int((zc + Rh) / PZ) + 2)):
        for gxx in range(max(0, int((xc - Rh) / PX)), min(Wd, int((xc + Rh) / PX) + 2)):
            if not in_hex_pt(gxx * PX, gzz * PZ, xc, zc):
                continue
            if cls[gzz, gxx] == 3:
                mang += 1
            elif cls[gzz, gxx] == 4:
                mud += 1
    if mang + mud and mang / (mang + mud) > STANDING_SHARE:
        mangrove_standing.append(ti)
print("banks with standing mangroves", len(mangrove_standing))

# ---------------------------------------------------------------- Section 45.11: the creek's bridges
# Five crossings read off the OSM crop (osm_patto_crop.png, N 15.503 S 15.487 W 73.825 E 73.842): each an axis between
# two OSM pixels. It is snapped to the board's channel nearest the OSM middle along that axis, and its ends carried out to where the
# ground is 0.2 m and up, and 3 m on (its deck top at least 1.4 m). kind: road (lanes
# given), lane (a narrow street), foot (a footbridge), cable (a cable stayed footbridge on one pylon). name only where
# sourced (docs/festa/facts_pending.md); colourful only where sourced.
BRIDGES = [
    # New Patto Bridge at the creek mouth, two lanes (the OSM map names it there)
    {"name": "New Patto Bridge", "kind": "road", "lanes": 2, "w": 11.0, "a": (602, 286), "b": (662, 318)},
    # near Fontainhas
    {"name": None, "kind": "lane", "lanes": 1, "w": 6.0, "a": (502, 412), "b": (542, 427)},
    # a narrow footbridge over the creek's east channel
    {"name": None, "kind": "foot", "lanes": 0, "w": 2.6, "a": (515, 517), "b": (546, 517)},
    # Gyan Setu: from Rua de Ourem across the whole creek, about 54 m on the map (its cited span: 50 m)
    {"name": "Gyan Setu", "kind": "cable", "lanes": 0, "w": 3.0, "a": (497, 638), "b": (533, 638), "colourful": True},
    # the road bridge at the south end (Mala to Patto)
    {"name": None, "kind": "road", "lanes": 2, "w": 10.0, "a": (495, 760), "b": (565, 760)},
]


def osm_m(px_, py_):
    lon = oW + (px_ + 0.5) / osm.width * (oE - oW)
    lat = oN - (py_ + 0.5) / osm.height * (oN - oS)
    gx_, gy_ = to_grid(lat, lon)
    return gx_ * PX, gy_ * PZ


def h_m(x, z):
    return float(h[min(H - 1, max(0, int(round(z / PZ)))), min(Wd - 1, max(0, int(round(x / PX))))])


bridges = []
for br in BRIDGES:
    ax, az = osm_m(*br["a"])
    bx, bz = osm_m(*br["b"])
    mx, mz = (ax + bx) / 2, (az + bz) / 2
    L = math.hypot(bx - ax, bz - az)
    ux, uz = (bx - ax) / L, (bz - az) / L
    # the board's creek can lie a few tens of metres off the OSM drawing: along the OSM axis, the channel (ground below
    # -0.5 m) nearest the OSM middle; the deck spans it out to where the ground is 0.2 m and up, and 3 m on
    at = lambda t: h_m(mx + ux * t, mz + uz * t)
    wet = [t * 0.5 for t in range(-160, 161) if at(t * 0.5) < -0.5]
    if not wet:
        raise SystemExit("bridge %s: no channel on the board within 80 m of its OSM middle" % (br["name"] or br["kind"]))
    seed = min(wet, key=abs)
    lo = seed
    while lo > seed - 120 and at(lo) < 0.2:
        lo -= 0.5
    hi = seed
    while hi < seed + 120 and at(hi) < 0.2:
        hi += 0.5
    ends = [[round(mx + ux * t, 2), round(mz + uz * t, 2)] for t in (lo - 3, hi + 3)]
    top = max(h_m(*ends[0]), h_m(*ends[1]), 1.4)
    bridges.append({"name": br["name"], "kind": br["kind"], "lanes": br["lanes"], "w": br["w"], "a": ends[0], "b": ends[1],
                    "h": round(top, 2), "colourful": bool(br.get("colourful"))})
    print("bridge", br["name"] or br["kind"], "length m", round(math.hypot(ends[1][0] - ends[0][0], ends[1][1] - ends[0][1]), 1), "ends", ends, "h", round(top, 2))

json.dump({"W": Wd, "H": H, "PX": PX, "PZ": PZ, "buildings": buildings, "landmarks": landmarks, "mangroves": mangroves, "scrub": scrub, "trees": trees,
           "cars": cars, "people": people, "stalls": stalls, "fest": fest, "poder": poder, "grid": lines, "tiles": tiles,
           "creek": [[x * PX, y * PZ] for x, y in json.load(open(C + "creek_grid.json"))], "bankTop": bank_top, "mangroveStanding": mangrove_standing, "bridges": bridges}, open(O + "scene.json", "w"))
print("size m", round(Wd * PX), round(H * PZ), "fest", [tuple(round(v) for v in p) for p in fest_m])
