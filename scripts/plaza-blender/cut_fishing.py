"""Paints the fishing close-up's renders and cuts them into the pictures the
game lays over each other (apps/client/src/plaza/fight/backdrop.ts).

  python cut_fishing.py <work folder> <out folder> day|night [pond|<thing>|clouds ...]
"""
import os
import sys

import plazakit  # noqa: F401
import numpy as np
from cutting import halved, picture
from noise import rgb
from PIL import Image
from scipy import ndimage as nd

from fishing import air, near_side
from fishing.hours import HOURS
from fishing.picture import bare_sky, painted
from fishing.view import HY, TALL, WIDE

LAND_FOOT = 22      # scene-frame.ts: how far under the horizon the land's picture goes
SKY = (WIDE // 2, HY // 2)   # the sky is soft: half its size is enough
STRAY = 0.05        # less than this is the renders' own grain, not the thing
# The shade a thing lays on the water at its foot, away from the light: how far
# (view's units), how soft, how strong, its color.
FOOT_SHADE = dict(across=-5, down=9, soft=4.5, much=0.42, color="#0a2740")
EASE = 10           # and it is gone so far before its picture ends
QUALITY = dict(quality=86, method=6)


def smaller(img, cover, size):
    return halved(picture(np.dstack([img, cover])), size)


def pond(work, hour, name):
    img, cover, _ = painted(work, name, hour)
    whole = smaller(img, cover, (WIDE, TALL))
    land = whole[: HY + LAND_FOOT].copy()
    land[HY:, :, 3] = 1
    # Shrinking sharpens, and a trunk's crease went near black again.
    land[..., :3] = air.lifted(land[..., :3], np.inf, hour.deepest)
    sky = bare_sky(work, name, hour)
    sky = sky[: round(sky.shape[0] * HY / TALL)]
    yield "sky", smaller(sky, np.ones(sky.shape[:2]), SKY)[..., :3]
    yield "land", land
    yield "water", whole[HY:, :, :3]


def shaded(img, cover, scale):
    """With the thing's shade on the water round it."""
    reach = nd.shift(cover, (FOOT_SHADE["down"] * scale, FOOT_SHADE["across"] * scale), order=1)
    shade = nd.gaussian_filter(reach, FOOT_SHADE["soft"] * scale) * FOOT_SHADE["much"]
    h, w = cover.shape
    ease = lambda away: np.clip(away / (EASE * scale), 0, 1)
    shade *= ease(np.minimum(np.arange(w), np.arange(w)[::-1])) * ease(np.arange(h)[::-1])[:, None]
    whole = cover + shade * (1 - cover)
    part = (cover / np.maximum(whole, 1e-3))[..., None]
    return img * part + rgb(FOOT_SHADE["color"]) * (1 - part), whole


def near(work, hour, name, piece):
    """The thing by itself: where it is not, only what it does to the water
    (its mirror, its shade), as thin as tells the same."""
    x0, x1, top, foot = piece.window
    img, cover, things = painted(work, name, hour)
    if piece.on_pond:
        bare, _, _ = painted(work, name + "-bare", hour)
        room = np.where(img > bare, 1 - bare, bare)
        need = (np.abs(img - bare) / np.maximum(room, 0.02)).max(-1)
        cover = np.maximum(things, np.clip((need - STRAY) / (1 - STRAY), 0, 1))
        img = np.clip(bare + (img - bare) / np.maximum(cover, 1e-3)[..., None], 0, 1)
        img, cover = shaded(img, cover, img.shape[1] / (x1 - x0))
    return smaller(img, cover, (x1 - x0, foot - top))


def pictures(work, hour, stem, what):
    if what == "pond":
        yield from pond(work, hour, f"{stem}-pond")
    elif what == "clouds":
        strip = Image.open(os.path.join(work, f"clouds-{stem.split('-')[1]}.png"))
        yield what, halved(strip, (strip.width // 2, strip.height // 2))
    else:
        yield what, near(work, hour, f"{stem}-{what}", near_side.PIECES[what])


def main(work, out, time, *what):
    for one in what or ("pond", "clouds", *near_side.PIECES):
        for name, a in pictures(work, HOURS[time], f"fishing-{time}", one):
            path = os.path.join(out, f"plaza-fight-{name}-{time}.webp")
            picture(a).save(path, **QUALITY)
            print(f"{os.path.basename(path)} {a.shape[1]}x{a.shape[0]} {os.path.getsize(path) / 1024:.0f} KB")


if __name__ == "__main__":
    main(*sys.argv[1:])
