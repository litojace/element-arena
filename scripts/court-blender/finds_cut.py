"""Cuts small things that lie on sand into one picture to lay on any sand.

  python finds_cut.py <work folder> <painted folder> <model id>

It is named as the layout says (`picture`). The strip was painted twice, bare and with its finds (finds-layout.ts). Where a
thing stands the picture shows it; the sand heaped at its foot (kind SOFT) runs
out to nothing; on the ground round it only its shade is left, as a clear dark.
Each find has to lie whole inside its own room.
"""
import json
import os
import sys

import courtkit  # noqa: F401
import numpy as np
from kinds import GROUND, SOFT
from noise import mix, rgb, smooth
from PIL import Image

from cut import CRISP
from paint_court import CourtLayer

F = np.float32
SHADE = "#4a2c16"
# Under this the sand's own grain would show as shade.
GRAIN = 0.035
# Drawn px above the ground over which heaped sand goes over into the hill's own.
HEAP_ENDS = 0.3, 3.2
QUALITY = 90


def painted(work, part):
    return np.asarray(Image.open(os.path.join(work, part + ".png")).convert("RGB"), F) / 255


def main(work, out, _model):
    with open(os.path.join(work, "layout.json")) as f:
        layout = json.load(f)
    layer = CourtLayer(work, "finds")
    seen, bare = painted(work, "finds"), painted(work, "bare")
    ground = np.isin(layer.kind, (0, GROUND))
    # As much of a dark brown as makes the bare sand this dark.
    light = lambda img: layer.blur(img.mean(-1), 0.35)
    dark = float(rgb(SHADE).mean())
    shade = np.clip((light(bare) - light(seen)) / np.maximum(light(bare) - dark, 1e-3) - GRAIN, 0, 0.9)
    # Through a heap's thin edge the hill's own sand shows, in the same shade.
    thing = np.where(ground, 0, np.where(layer.kind == SOFT, smooth(*HEAP_ENDS, layer.up()), 1)).astype(F)
    alpha = thing + (1 - thing) * shade
    colour = mix(rgb(SHADE), seen, thing / np.maximum(alpha, 1e-4))
    step = round(layer.scale / layout["density"])
    h, w = (n // step for n in alpha.shape)
    small = lambda a: a[:h * step, :w * step].reshape(h, step, w, step, -1).mean((1, 3))
    a = small(alpha[..., None])
    picture = np.dstack([small(colour * alpha[..., None]) / np.maximum(a, 1e-4), a])
    rows, edges = a[..., 0], [round(x * layout["density"]) for x in layout["edges"]] + [w]
    for name, x0, x1 in zip(layout["finds"], edges, edges[1:]):
        room = rows[:, x0:x1]
        most = max(room[0].max(), room[-1].max(), room[:, 0].max(), room[:, -1].max())
        if most > 0.06:
            raise SystemExit(f"finds_cut.py: {name} reaches the edge of its room ({most:.2f} solid there)")
    image = Image.fromarray((np.clip(picture, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA").filter(CRISP)
    path = os.path.join(out, layout["picture"] + ".webp")
    image.save(path, quality=QUALITY, method=6)
    print(f"{layout['picture']}.webp  {w}x{h}  {os.path.getsize(path) / 1024:.0f} KB")


if __name__ == "__main__":
    main(*sys.argv[1:4])
