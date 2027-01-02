"""What a lamp adds to a dark picture, as a picture of its own: the comic lays
it over the unlit one, so the two together are the lit one.

  python lamplight.py <work folder> <place> [--camera panel]

The place's pictures.py names them: LIT = {"light": ("lit", "unlit")}, each a
painted layer; <camera>-light.png is written, ready for ship.py.
SHADE = {"shade": ("open", "shadowed")} is the other way round: what a light's
own shadows take from a picture painted without them, as a dark veil the comic
turns up and down with the light.
GOLDEN = 1 there keeps a flame's light gold on stone so blue that it would
show pink; between 0 and 1 is part of the way.
SPARED = {"light": ((left, top, right, bottom), ...)} in the frame's units: where
GOLDEN leaves the colours alone, as a lamp's own glass.
BROAD = 9 there closes the gaps of up to 9 pixels the light leaves, as the dark
joints between lit stones: it looks the same and packs a third smaller.
"""
import argparse
import importlib
import os

import numpy as np
from PIL import Image, ImageFilter

FRAME = 3600  # the panel's width in its own units
LEAST, FULL = 3.0, 26.0  # of 255: a difference nobody sees, one that is all lamplight


def smoothed(a, rounds=2):
    for _ in range(rounds):
        p = np.pad(a, 1, mode="edge")
        a = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] + 2 * a) / 6
    return a


def golden(off, on, much):
    """The lit colours with what the lamps added turned from pink to gold."""
    added = np.clip(on - off, 0, None)
    gold = np.dstack([added[..., 0], added[..., 1] * 0.92, added[..., 2] * 0.45 - added[..., 0] * 0.34])
    return np.clip(on + much * (gold - added), 0, 255)


def closed(a, gap):
    """A light's strength (0 to 1) with its narrow gaps closed."""
    im = Image.fromarray((a * 255).round().astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.MaxFilter(gap)).filter(ImageFilter.GaussianBlur(gap / 3)), float) / 255


def light_between(unlit, lit, much=0.0, broad=0, spared=()):
    """RGBA: the lit picture where the lamps reach, see-through elsewhere."""
    off, on = (np.asarray(im.convert("RGBA"), float) for im in (unlit, lit))
    if much:
        solid = np.clip(on[..., 3:] / 25.5 - 9, 0, 1)  # (smoke in the open air keeps its own colour)
        k = on.shape[1] / FRAME
        for box in spared:
            left, top, right, bottom = (round(v * k) for v in box)
            solid[top:bottom, left:right] = 0
        on = np.dstack([golden(off[..., :3], on[..., :3], much * solid), on[..., 3]])
    more = np.abs(on[..., :3] - off[..., :3]).max(-1)
    t = np.clip((smoothed(more) - LEAST) / (FULL - LEAST), 0, 1)
    alpha = t * t * (3 - 2 * t)
    alpha = closed(alpha, broad) if broad else alpha
    out = np.dstack([on[..., :3], alpha * on[..., 3]])
    return Image.fromarray(out.round().astype(np.uint8), "RGBA")


def shade_between(open_, shadowed, dark=(30, 20, 28)):
    """RGBA: a dark veil that turns the open picture into the shadowed one."""
    a, b = (smoothed(np.asarray(im.convert("RGB"), float).mean(-1)) for im in (open_, shadowed))
    deep = np.mean(dark)
    veil = np.clip((a - b - LEAST) / np.maximum(a - deep, 8.0), 0, 0.85)
    out = np.dstack([np.full_like(a, c) for c in dark] + [veil * 255])
    return Image.fromarray(out.round().astype(np.uint8), "RGBA")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("place")
    a.add_argument("--camera", default="panel")
    o = a.parse_args()
    path = lambda layer: os.path.join(o.work, f"{o.camera}-{layer}.png")
    place = importlib.import_module(o.place + ".pictures")
    for name, (lit, unlit) in getattr(place, "LIT", {}).items():
        light_between(Image.open(path(unlit)), Image.open(path(lit)), getattr(place, "GOLDEN", 0.0), getattr(place, "BROAD", 0), getattr(place, "SPARED", {}).get(name, ())).save(path(name))
        print(f"light {name}")
    for name, (open_, shadowed) in getattr(place, "SHADE", {}).items():
        shade_between(Image.open(path(open_)), Image.open(path(shadowed))).save(path(name))
        print(f"shade {name}")


if __name__ == "__main__":
    main()
