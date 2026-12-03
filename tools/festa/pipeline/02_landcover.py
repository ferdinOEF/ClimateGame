"""Land cover grid for the Patto board from the CZMP map (+ OSM raster for the creek channel) and the Copernicus DEM."""
import os
ROOT = os.path.dirname(os.path.abspath(__file__))
IN = os.path.join(ROOT, "inputs")
WK = os.path.join(ROOT, "work")

import json, math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

D = WK + "/"
N, S, W, E = 15.5035, 15.4855, 73.8245, 73.8455
crz = np.asarray(Image.open(IN + "/czmp_board_crop.png").convert("RGB")).astype(int)
H, Wd = crz.shape[:2]
R, G, B = crz[..., 0], crz[..., 1], crz[..., 2]

water = (B > 170) & (B > R + 60) & (G > 120) & (R < 120)
pond = (B > 230) & (G > 195) & (R > 130) & (R < 215) & (B > R + 30)
mang = (G > R + 6) & (G > B + 25) & (R < 160) & (G < 190)
yellow = (R > 190) & (G > 150) & (B < 140) & (R > B + 70)
hatch = (R > 150) & (R < 200) & (G > 150) & (G < 200) & (B < 135) & (abs(R - G) < 25)
grey = (abs(R - G) < 12) & (abs(G - B) < 12) & (R > 90) & (R < 215)
pink = (R > 210) & (G > 160) & (G < 215) & (B > 180) & (R > G + 20)

def frac(m, k=5):
    return ndi.uniform_filter(m.astype(float), size=k)

fw, fp, fm, fy, fh, fg = frac(water, 7), frac(pond, 7), frac(mang, 7), frac(yellow, 7), frac(hatch, 15), frac(grey, 9)

# OSM raster water (creek channel detail) resampled onto this grid
osm = Image.open(IN + "/osm_patto_crop.png").convert("RGB")
oN, oS, oW, oE = 15.503, 15.487, 73.825, 73.842
lat = N - (np.arange(H) + 0.5) / H * (N - S)
lon = W + (np.arange(Wd) + 0.5) / Wd * (E - W)
LON, LAT = np.meshgrid(lon, lat)
ox = ((LON - oW) / (oE - oW) * osm.width).astype(int)
oy = ((oN - LAT) / (oN - oS) * osm.height).astype(int)
inside = (ox >= 0) & (ox < osm.width) & (oy >= 0) & (oy < osm.height)
oa = np.asarray(osm).astype(int)
osw = np.zeros((H, Wd), bool)
oxc, oyc = np.clip(ox, 0, osm.width - 1), np.clip(oy, 0, osm.height - 1)
pr = oa[oyc, oxc]
osw = inside & (pr[..., 2] > 195) & (pr[..., 2] > pr[..., 0] + 25)
fosw = frac(osw, 5)

cls = np.zeros((H, Wd), np.uint8)  # 0 land
cls[(fh > 0.05) & (fg < 0.5)] = 6  # khazan field (hatched)
cls[fg > 0.45] = 5  # scrub / buffer
# CZMP orange (CRZ-III NDZ) and yellow (200 to 500 m from the HTL) are open land, not mud: mud banks come only from the creek corridor below
cls[fm > 0.35] = 3  # mangrove
cls[fp > 0.35] = 2  # pond
cls[(fw > 0.45)] = 1
# the scan seam at the top: trust OSM north of row 125
top = np.arange(H)[:, None] < 125
cls[top & ~(fosw > 0.5) & (cls == 1) & inside] = 0
cls[top & (fosw > 0.5)] = 1
# the stipple buffer is an overlay, not land cover, inside the town: keep it only east of the creek and low
DEMm = json.load(open(IN + "/panaji-cop30.json"))
dem = np.fromfile(IN + "/panaji-cop30.bin", dtype="<i2").reshape(DEMm["height"], DEMm["width"]) / 10
fr = (DEMm["north"] - LAT) / DEMm["pixelDeg"] - 0.5
fc = (LON - DEMm["west"]) / DEMm["pixelDeg"] - 0.5
h = ndi.map_coordinates(ndi.minimum_filter(dem, 3), [fr, fc], order=1)  # lower envelope: ground not roofs
h = ndi.gaussian_filter(h, 3)
west = LON < 73.8325
cls[(cls == 5) & (west | (h > 4))] = 0
cls[(cls == 6) & west] = 0
cls = ndi.median_filter(cls, 5)
# Mandovi: under the Atal Setu deck is water
gy, gx = np.mgrid[0:H, 0:Wd]
cls[(gy < 112) & (gx > 395) & (gx < 475)] = 1
# Ourem creek: continuous channel from the traced line (OSM crop px -> grid)
CREEK = [(690, 60), (680, 120), (668, 175), (650, 230), (610, 290), (565, 340), (525, 395), (508, 465), (508, 560), (512, 650), (532, 728), (585, 782), (655, 826), (735, 878), (825, 926), (925, 962), (1050, 985), (1188, 992)]
pts = []
for x, y in CREEK:
    la = 15.503 - y / 1155 * 0.016; lo = 73.825 + x / 1188 * 0.017
    pts.append(((lo - W) / (E - W) * Wd, (N - la) / (N - S) * H))
def seg_dist(P):
    best = np.full((H, Wd), 1e9)
    for (ax, ay), (bx, by) in zip(P, P[1:]):
        vx, vy = bx - ax, by - ay
        t = np.clip(((gx - ax) * vx + (gy - ay) * vy) / (vx * vx + vy * vy), 0, 1)
        best = np.minimum(best, np.hypot(gx - ax - t * vx, gy - ay - t * vy))
    return best
dc = seg_dist(pts)
np.save(D + "dcreek.npy", dc.astype(np.float32))
json.dump(pts, open(D + "creek_grid.json", "w"))
rng = np.random.default_rng(4)
noise = ndi.gaussian_filter(rng.random((H, Wd)), 6)
noise = (noise - noise.min()) / (noise.max() - noise.min())
north = gy < 330
bank = (dc >= 4.5) & (dc < 13) & north
cls[bank & (cls == 0)] = 4                      # muddy bank
cls[bank & (cls == 5)] = 4
cls[bank & (noise > 0.58) & (dc > 6)] = 3                  # spots of real mangrove fringe
cls[(dc < 4.5)] = 1                             # the channel, about 28 m wide
cls[(dc < 2.2)] = 1
cnt = np.bincount(cls.ravel(), minlength=7)
print("classes", dict(zip(["land", "water", "pond", "mangrove", "mudflat", "scrub", "khazan"], cnt.tolist())), "grid", Wd, H, "m/px", round((N - S) * 110574 / H, 2))
np.save(D + "cls.npy", cls)
np.save(D + "h.npy", h.astype(np.float32))
pal = np.array([[205, 200, 185], [30, 110, 150], [70, 150, 160], [40, 85, 50], [150, 125, 80], [120, 140, 90], [170, 165, 90]], np.uint8)
Image.fromarray(pal[cls]).save(D + "cls.png")
