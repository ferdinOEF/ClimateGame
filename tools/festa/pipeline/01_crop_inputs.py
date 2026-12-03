"""Make the two cropped inputs the board is built from.

1. inputs/czmp_board_crop.png: the CZMP 2019 Mandovi sheet (georeferenced GeoTIFF, WGS84,
   about 3.1 m a pixel) cropped to the board: lat 15.4855 to 15.5035, lon 73.8245 to 73.8455.
2. inputs/osm_patto_crop.png: the Panjim game's OpenStreetMap overlay (panaji-osm.webp)
   cropped to lat 15.487 to 15.503, lon 73.825 to 73.842 and scaled up 3x.

Usage: python3 01_crop_inputs.py /path/to/goa_mandovi_4sec_v3.tif
Both outputs are already in inputs/, so this only needs running if the sources change.
"""
import os, sys, math
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
IN = os.path.join(ROOT, "inputs")
Image.MAX_IMAGE_PIXELS = None

# 1. CZMP sheet. Geotransform read from the GeoTIFF's ModelTiepoint / ModelPixelScale tags.
if len(sys.argv) > 1:
    im = Image.open(sys.argv[1])
    lon0, lat0 = 73.74990327690104, 15.625028155458471
    dx, dy = 2.8588254631284524e-05, 2.856457107636793e-05
    N, S, W, E = 15.5035, 15.4855, 73.8245, 73.8455
    box = (round((W - lon0) / dx), round((lat0 - N) / dy), round((E - lon0) / dx), round((lat0 - S) / dy))
    im.crop(box).convert("RGB").save(os.path.join(IN, "czmp_board_crop.png"))
    print("czmp crop", box)

# 2. OSM overlay (Web Mercator raster from the Panjim game repo, public/maps/panaji-osm.webp)
im = Image.open(os.path.join(IN, "panaji-osm.webp")).convert("RGB")
Wp, Hp = im.size
b = {"north": 15.524, "south": 15.443290823463713, "west": 73.784, "east": 73.8718703125}


def my(l):
    return math.log(math.tan(math.pi / 4 + l * math.pi / 360))


def px(la, lo):
    return (lo - b["west"]) / (b["east"] - b["west"]) * Wp, (my(b["north"]) - my(la)) / (my(b["north"]) - my(b["south"])) * Hp


x0, y0 = px(15.503, 73.825)
x1, y1 = px(15.487, 73.842)
c = im.crop((int(x0), int(y0), int(x1), int(y1)))
c = c.resize((c.width * 3, c.height * 3), Image.LANCZOS)
c.save(os.path.join(IN, "osm_patto_crop_check.png"))
print("osm crop", c.size, "(compare with osm_patto_crop.png, which the scripts use)")
