"""Paints over the ship's renders with the comic's brush (comic-blender/
paint_scene.py) and saves them as the page's pictures.

  python paint_deck.py <work folder> <out folder> [--only wheel,nest]"""
import argparse
import os
import sys
from dataclasses import replace
from types import SimpleNamespace

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import comickit  # noqa: E402,F401
import numpy as np  # noqa: E402
import paint_scene  # noqa: E402
from collections import defaultdict  # noqa: E402
from heights_hours import SUNRISE  # noqa: E402
from PIL import Image  # noqa: E402
from pictures import QUALITY, SCALE  # noqa: E402

# On deck the air is clear, as in chapter 4 (heights_airship/air.py).
CLEAR = replace(SUNRISE.near, near=24.0, far=120.0)
AIR = lambda name: SimpleNamespace(AIR={name: CLEAR}, SKY=SUNRISE.sky, SETTLE={})


def kept(layer, name):
    """A layer painted, at the size it is kept, made small with its
    see-through part."""
    picture = paint_scene.painted(layer, name, AIR(name))
    x0, x1, r0, r1 = layer.meta["window"]
    size = round((x1 - x0) * SCALE[name]), round((r1 - r0) * SCALE[name])
    im = Image.fromarray((np.clip(picture, 0, 1) * 255 + 0.5).astype(np.uint8))
    return im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")


def in_a_row(frames):
    """The pennant's loop as one strip: the page shows a frame at a time."""
    wide, tall = frames[0].size
    out = Image.new("RGBA", (wide * len(frames), tall))
    for i, frame in enumerate(frames):
        out.paste(frame, (i * wide, 0))
    return out


def save(im, name, out):
    file = os.path.join(out, name + ".webp")
    im.save(file, quality=QUALITY[name], method=6, alpha_quality=60)
    print(f"{name}.webp  {im.width}x{im.height}  {os.path.getsize(file) / 1024:.0f} KB", flush=True)


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("out")
    a.add_argument("--only", default="")
    o = a.parse_args()
    os.makedirs(o.out, exist_ok=True)
    rendered = [f[5:-10] for f in sorted(os.listdir(o.work)) if f.startswith("deck-") and f.endswith("-meta.json")]
    frames = defaultdict(list)
    for file in rendered:
        frames["pennant" if file.startswith("pennant-") else file].append(file)
    for name in [n for n in o.only.split(",") if n] or frames:
        save(in_a_row([kept(paint_scene.PanelLayer(o.work, f"deck-{file}"), name) for file in frames[name]]), name, o.out)


if __name__ == "__main__":
    main()
