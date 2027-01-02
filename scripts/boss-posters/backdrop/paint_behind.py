"""Paints over what behind.py rendered, as the arenas are painted
(scripts/court-blender/paint_court.py): the thin warm pen, the painter's light,
clouds of fog, paper.

  python paint_behind.py <work folder> <boss>-<picture> <cutouts folder>

Leaves behind-<name>.png and behind-<name>.bin in the cutouts' folder, where
paint.ts finds them: the picture, clear where the poster paints its own sky, and
how far each point is (32-bit floats, in the poster's units, top row first).
"""
import importlib
import json
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../court-blender"))
import courtkit  # noqa: E402,F401
import fog_brush  # noqa: E402
import numpy as np  # noqa: E402
import paint  # noqa: E402
from noise import mix, rgb, smooth  # noqa: E402
from paint_court import CourtLayer, grain  # noqa: E402
from PIL import Image  # noqa: E402

from eye import rays  # noqa: E402

FAR_OFF = 900.0  # what the sky's distance reads as


def main(work, name, cuts):
    with open(os.path.join(work, name + ".json")) as f:
        view = json.load(f)
    place = importlib.import_module("places." + view["boss"].replace("-", "_"))
    layer = CourtLayer(work, name)
    layer.wander = 0  # what is built is straight
    far = np.where(layer.depth > 0, layer.depth, FAR_OFF * view["units"]) / view["units"]
    air = place.AIR
    img = paint.light(layer, air)
    veil = (air.most * smooth(air.near, air.far, far) * (layer.kind != 0)).astype(np.float32)
    img = mix(img, rgb(air.haze), veil)
    ink = paint.pen(layer, air.pen) * (1 - np.clip(veil, 0, 0.85))
    solid = np.maximum(layer.alpha, ink)
    sky = place.sky(layer, *rays(view, layer.shape))
    if sky is not None:
        clouds = fog_brush.read(layer, layer.stem, None, rim=True)
        if clouds:
            sky = clouds.over(air, sky, np.ones(layer.shape, np.float32), place.TONES)[0]
            # A cloud hides what stands beyond it, and melts round its foot.
        img, solid = mix(sky, img, layer.alpha), np.ones(layer.shape, np.float32)
    img = place.over(layer, view, img) if hasattr(place, "over") else img
    done = grain(layer, paint.finish(layer, air, img, ink), np.maximum(veil, ink), place.GRAIN)
    out = (np.clip(np.dstack([done, solid]), 0, 1) * 255 + 0.5).astype(np.uint8)
    Image.fromarray(out).save(os.path.join(cuts, f"behind-{name}.png"))
    far.astype("<f4").tofile(os.path.join(cuts, f"behind-{name}.bin"))


if __name__ == "__main__":
    main(*sys.argv[1:4])
