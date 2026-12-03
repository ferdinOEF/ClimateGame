"""Flood depth fields for the mockups (illustration only; the game's own flood model will set the real reach).

Water starts in the Mandovi, the creek, the ponds and the marsh, and spreads over ground lower than the water's level.
The level falls with distance from the water it came from (it has to push along streets and fields), so a flood reaches
the low ground near the creek first and thins out inland instead of filling every hollow on the board at once.
Writes viewer/public/flood_<name>.bin (float32 depth in metres, same grid as height.bin) and floods.json.
"""
import os, json
import numpy as np
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.abspath(__file__))
O = os.path.join(ROOT, "..", "..", "..", "public", "festa") + "/"  # Section 42: the game reads these from public/festa/
meta = json.load(open(O + "scene.json"))
W, H, PX = meta["W"], meta["H"], meta["PX"]
h = np.fromfile(O + "height.bin", dtype="<f4").reshape(H, W)
cls = np.load(os.path.join(ROOT, "work", "cls.npy"))
water0 = h < -0.3                                      # Mandovi, creek channel, ponds
fest = np.zeros((H, W), bool)
from PIL import Image, ImageDraw
img = Image.new("L", (W, H), 0)
ImageDraw.Draw(img).polygon([(x / PX, z / meta["PZ"]) for x, z in meta["fest"]["tri"]], fill=255)
fest = np.asarray(img) > 0

def flood(level, fall, guard=None, guard_drop=0.0):
    """level: metres above mean sea level at the water's edge; fall: metres lost per 100 m inland."""
    dist = ndi.distance_transform_edt(~water0) * PX
    eff = level - fall * dist / 100.0
    if guard is not None:                               # builds hold the water back near what they guard
        eff = eff - guard_drop * guard
    wet = (h < eff) | water0
    lab, _ = ndi.label(wet)
    keep = np.isin(lab, np.unique(lab[water0]))
    depth = np.where(keep, np.maximum(eff - np.maximum(h, -0.05), 0), 0).astype(np.float32)  # the river and creek rise with it
    return depth

# a band along the creek, the plaza and the Festa: where mangroves, khazans and desilting would act in the mockup
gy, gx = np.mgrid[0:H, 0:W]
dcreek = np.load(os.path.join(ROOT, "work", "dcreek.npy"))
guard = np.clip(1.0 - (dcreek - 4) / 120.0, 0, 1)      # strongest at the creek, gone 380 m away

S = {
    "tide": flood(2.33, 1.0),                          # 26 June 2017: 2.33 m above mean sea level at Rua de Ourem
    "tide_kept": flood(2.33, 1.0, guard, 0.75),
    "flood2": flood(3.0, 0.45),
    "flood2_kept": flood(3.0, 0.45, guard, 1.35),
}
out = {}
for k, d in S.items():
    d.astype("<f4").tofile(O + f"flood_{k}.bin")
    wet = (d > 0.05) & ~water0
    out[k] = {"wet_km2": round(float(wet.sum()) * PX * meta["PZ"] / 1e6, 3), "fest_wet_share": round(float((wet & fest).sum() / fest.sum()), 2),
              "max_depth": round(float(d.max()), 2)}
json.dump(out, open(O + "floods.json", "w"), indent=1)
print(json.dumps(out, indent=1))
