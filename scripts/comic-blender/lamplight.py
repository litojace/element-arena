"""What a lamp adds to a dark picture, as a picture of its own: the comic lays
it over the unlit one, so the two together are the lit one.

  python lamplight.py <work folder> <place> [--camera panel]

The place's pictures.py names them: LIT = {"light": ("lit", "unlit")}, each a
painted layer; <camera>-light.png is written, ready for ship.py.
"""
import argparse
import importlib
import os

import numpy as np
from PIL import Image

LEAST, FULL = 3.0, 26.0  # of 255: a difference nobody sees, one that is all lamplight


def smoothed(a, rounds=2):
    for _ in range(rounds):
        p = np.pad(a, 1, mode="edge")
        a = (p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:] + 2 * a) / 6
    return a


def light_between(unlit, lit):
    """RGBA: the lit picture where the lamps reach, see-through elsewhere."""
    off, on = (np.asarray(im.convert("RGBA"), float) for im in (unlit, lit))
    more = np.abs(on[..., :3] - off[..., :3]).max(-1)
    t = np.clip((smoothed(more) - LEAST) / (FULL - LEAST), 0, 1)
    alpha = t * t * (3 - 2 * t)
    out = np.dstack([on[..., :3], alpha * on[..., 3]])
    return Image.fromarray(out.round().astype(np.uint8), "RGBA")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("place")
    a.add_argument("--camera", default="panel")
    o = a.parse_args()
    path = lambda layer: os.path.join(o.work, f"{o.camera}-{layer}.png")
    for name, (lit, unlit) in importlib.import_module(o.place + ".pictures").LIT.items():
        light_between(Image.open(path(unlit)), Image.open(path(lit))).save(path(name))
        print(f"light {name}")


if __name__ == "__main__":
    main()
