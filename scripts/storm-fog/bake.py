"""Bakes the storm cloud Thunderstorm draws (apps/client/src/storm-fog/).

    python3 scripts/storm-fog/bake.py

Needs numpy and Pillow. Three pictures: the cloud, and the lightning inside it
seen through its fog, once from a bolt on the left and once on the right."""
import json
from pathlib import Path

import numpy as np
from PIL import Image

import fog
from shapes import CLOUD

OUT = Path(__file__).resolve().parents[2] / "apps/client/src/storm-fog"
PER = 224      # voxels, and pixels, to a cloud's half width (108 of the court's px)
BOUNDS = dict(x=(-1.12, 1.22), y=(-0.80, 0.36), z=(-0.34, 0.46))
SUN = (0.55, 1.0, -0.95)  # the way it shines: from the upper left, over our shoulder
# A storm's violet gray, from its deepest shade to its lit crown.
TONES = (0x0E0C20, 0x1B1833, 0x312C50, 0x524C78, 0x7F7AA6, 0xB3AED2)
# Lightning through fog: violet where that is thick, then nearly white. No
# yellow: thinned over violet that turns a muddy gray.
FLASH = (0x7A5FD0, 0xB08CF8, 0xDECBFF, 0xFFFAF4)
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
    deep = box.puffs(cloud, bulges, rng)
    # Its underside thins out slowly, into the rain.
    soft = EDGE * (1 + 1.6 * fog.step(0.0, 0.16, box.y))
    wisps = 0.32 * box.wisps(cloud) * (1 + 3 * np.clip(bulges, -0.2, 0.2))
    dense = np.maximum(fog.step(0, 1, deep / soft), wisps).astype(np.float32)
    per = 1 / PER
    sun = fog.sunlight(dense, SUN, 15 * per)
    # The sky's own light falls straight down and gets in deeper.
    sky = fog.sunlight(dense, (0.02, 1.0, -0.35), 3.2 * per)
    # Its belly hangs in its own shade: the heaviest of it is the darkest.
    light = 0.03 + (0.60 * sun + 0.40 * sky) * (0.16 + 0.84 * fog.step(0.08, -0.40, box.y))
    body, cover = fog.seen(dense, light, 34 * per)
    pictures = {"cloud": np.dstack([ramp(TONES, np.clip(body * 1.15, 0, 1)), cover * 255])}
    for side, x in (("left", -ROOT), ("right", ROOT)):
        far = np.sqrt((box.x - x) ** 2 + ((box.y + 0.03) * 1.25) ** 2 + (box.z - 0.02) ** 2)
        lamp, _ = fog.seen(dense, np.exp(-far / 0.2) * 3.0, 10 * per)
        # The puffs' own form stays in it, or it would be a plain ball of light.
        v = np.clip(lamp * (0.42 + 1.05 * body), 0, 1)
        pictures[side] = np.dstack([ramp(FLASH, v), cover * 255 * fog.step(0.02, 0.5, v)])
    return pictures


def pack(pictures, gap=4, wide=1100):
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
    Image.fromarray(sheet).save(OUT / "cloud.webp", quality=84, method=6)
    (OUT / "cloud.json").write_text(json.dumps(cells, indent=2) + "\n")


if __name__ == "__main__":
    pack(bake(CLOUD))
