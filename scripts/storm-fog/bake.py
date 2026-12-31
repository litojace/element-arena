"""Bakes the storm clouds a fight draws (apps/client/src/ultimate-fx/storm-fog/).

    python3 scripts/storm-fog/bake.py [cloud ...]

Needs numpy and Pillow. Every part of a cloud is lit with the whole cloud
round it, and has three pictures: itself, and the lightning inside it seen
through its fog, once from a bolt on the left and once on the right."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

import fog
from shapes import CLOUDS

OUT = Path(__file__).resolve().parents[2] / "apps/client/src/ultimate-fx/storm-fog"
PER = 224      # voxels, and pixels, to a cloud's half width (108 of the court's px)
BOUNDS = dict(x=(-1.12, 1.22), y=(-0.80, 0.36), z=(-0.34, 0.46))
SUN = (0.55, 1.0, -0.95)  # the way it shines: from the upper left, over our shoulder
# A storm's violet gray, from its deepest shade to its lit crown.
TONES = (0x121026, 0x1F1C37, 0x322E50, 0x4C4770, 0x6F6993, 0x9C97BC)
# Lightning through fog: violet where that is thick, then nearly white.
FLASH = (0x7A5FD0, 0xB79BF5, 0xE9DCF6, 0xFFF6D2)
ROOT = 0.36    # how far from its middle a bolt leaves it
EDGE = 0.055   # how wide a puff's soft edge is


def ramp(tones, v):
    rgb = np.array([[t >> 16, t >> 8 & 255, t & 255] for t in tones], np.float32)
    at = np.linspace(0, 1, len(tones))
    return np.stack([np.interp(v, at, rgb[:, k]) for k in range(3)], -1)


def bake(cloud):
    rng = np.random.default_rng(cloud.seed)
    box = fog.Box(PER, **BOUNDS)
    bulges = box.bulges(rng)
    dense = []
    for part in cloud.parts:
        deep = box.puffs(part, bulges, rng)
        # Its underside thins out slowly, into the rain.
        soft = EDGE * (1 + 1.6 * fog.step(0.0, 0.16, box.y))
        d = fog.step(0, 1, deep / soft)
        if part.name == "belly":
            # Its top melts into the heap behind it, with no edge across that.
            d *= fog.step(-0.20, -0.03, box.y)
        if part.wisps:
            d = np.maximum(d, 0.32 * box.wisps(part) * (1 + 3 * np.clip(bulges, -0.2, 0.2)))
        dense.append(d.astype(np.float32))
    whole = np.maximum.reduce(dense)
    per = 1 / PER
    sun = fog.sunlight(whole, SUN, 15 * per)
    # The sky's own light falls straight down and gets in deeper.
    sky = fog.sunlight(whole, (0.02, 1.0, -0.35), 3.2 * per)
    light = 0.04 + (0.60 * sun + 0.40 * sky) * (0.34 + 0.66 * fog.step(0.12, -0.42, box.y))
    pictures = {}
    for part, d in zip(cloud.parts, dense):
        body, cover = fog.seen(d, light, 34 * per)
        pictures[part.name] = np.dstack([ramp(TONES, np.clip(body * 1.12, 0, 1)), cover * 255])
        for side, x in (("left", -ROOT), ("right", ROOT)):
            far = np.sqrt((box.x - x) ** 2 + ((box.y + 0.03) * 1.25) ** 2 + (box.z - 0.02) ** 2)
            lamp, _ = fog.seen(d, np.exp(-far / 0.17) * 3.0, 10 * per)
            # The puffs' own form stays in it, or it would be a plain ball of light.
            v = np.clip(lamp * (0.3 + 1.25 * body), 0, 1)
            pictures[f"{part.name}-{side}"] = np.dstack([ramp(FLASH, v), cover * 255 * fog.step(0.02, 0.5, v)])
    return pictures


def pack(name, pictures, gap=4, wide=1100):
    """Cuts each to what is seen of it and lays them out on one sheet."""
    cells, at, row = {}, [gap, gap], 0
    cuts = []
    for key, p in pictures.items():
        ys, xs = np.nonzero(p[..., 3] > 1.5)
        cuts.append((key, xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    for key, x0, y0, x1, y1 in sorted(cuts, key=lambda c: c[2] - c[4]):
        w, h = x1 - x0, y1 - y0
        if at[0] + w + gap > wide:
            at, row = [gap, at[1] + row + gap], 0
        # x, y, w, h, then the cloud's middle foot from the cut's corner.
        cells[key] = [int(v) for v in (at[0], at[1], w, h, -BOUNDS["x"][0] * PER - x0, -BOUNDS["y"][0] * PER - y0)] + [PER]
        at[0], row = at[0] + w + gap, max(row, h)
    sheet = np.zeros((at[1] + row + gap, wide, 4), np.uint8)
    for key, x0, y0, x1, y1 in cuts:
        x, y, w, h = cells[key][:4]
        sheet[y:y + h, x:x + w] = np.clip(pictures[key][y0:y1, x0:x1] + 0.5, 0, 255)
    OUT.mkdir(parents=True, exist_ok=True)
    Image.fromarray(sheet).save(OUT / f"{name}.webp", quality=84, method=6)
    (OUT / f"{name}.json").write_text(json.dumps(cells, indent=2) + "\n")


if __name__ == "__main__":
    for cloud in CLOUDS:
        if len(sys.argv) < 2 or cloud.name in sys.argv[1:]:
            pack(cloud.name, bake(cloud))
