# The Festa do Povo edition's map pipeline (Section 42)

From the Section 42 bundle (`festa_section42_bundle.zip`, branch `festa-bundle`). Python 3 with numpy, scipy and Pillow.

    python3 tools/festa/pipeline/02_landcover.py   # land cover and heights from the CZMP sheet, OSM and Copernicus (work/)
    python3 tools/festa/pipeline/03_scene_data.py  # tiles, buildings, trees, the Festa ground: public/festa/scene.json, height.bin, ground.jpg
    python3 tools/festa/pipeline/04_floods.py      # the reference flood fields: public/festa/flood_*.bin, floods.json

`work/` is made again by step 02 and is not checked in. Every step is seeded: a run gives the same files byte for byte.
The game's own flood model is the TypeScript port in `src/core/festa/flood.ts`; `tests/festa/` checks it against the
reference fields. `pipeline/viewer/` is the bundle's stand-alone viewer, kept as the reference for `src/festa/scene.ts`
(it read its files from `viewer/public/`, which now live in `public/festa/`).
