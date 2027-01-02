"""Paints over what behind.py rendered, as the arenas are painted
(scripts/court-blender/paint_court.py): the thin warm pen, the painter's light,
clouds of fog, paper.

  python paint_behind.py <work folder> <boss>-<picture> <cutouts folder>

Leaves in the cutouts' folder, where paint.ts finds them: behind-<name>.png, the
arena, clear where the sky is; behind-<name>-sky.png, if the arena has a sky of
its own; and behind-<name>.bin, how far each point is (32-bit floats, in the
poster's units, top row first).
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
    out = os.path.join(cuts, f"behind-{name}")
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
    sky = place.sky(*rays(view, layer.shape))
    if sky is not None:
        clouds = fog_brush.read(layer, layer.stem, None, rim=True)
        if clouds:
            sky = clouds.over(air, sky, np.ones(layer.shape, np.float32), place.TONES)[0]
        save(grain(layer, sky, np.zeros(layer.shape, np.float32), place.GRAIN), f"{out}-sky.png")
    done = grain(layer, paint.finish(layer, air, img, ink), np.maximum(veil, ink), place.GRAIN)
    save(np.dstack([done, solid]), out + ".png")
    far.astype("<f4").tofile(out + ".bin")


def save(picture, path):
    Image.fromarray((np.clip(picture, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path)


if __name__ == "__main__":
    main(*sys.argv[1:4])
