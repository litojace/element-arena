"""Paints over the ship's renders with the comic's brush (comic-blender/
paint_scene.py) and saves them as the page's pictures.

  python paint_deck.py <work folder> <out folder> [--only wheel,nest]"""
import argparse
import json
import os
import sys
from dataclasses import replace
from types import SimpleNamespace

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import comickit  # noqa: E402,F401
import aloft  # noqa: E402
import contact  # noqa: E402
import cv2  # noqa: E402
import numpy as np  # noqa: E402
import paint_scene  # noqa: E402
from aloft.plain import Plain  # noqa: E402
from collections import defaultdict  # noqa: E402
from heights_hours import SUNRISE  # noqa: E402
from PIL import Image  # noqa: E402
from pictures import QUALITY, SCALE  # noqa: E402

# On deck the air is clear, as in chapter 4 (heights_airship/air.py).
CLEAR = replace(SUNRISE.near, near=24.0, far=120.0)
EDGE = 0.45  # how softly a silhouette ends, in pixels of the kept picture
AIR = lambda name: SimpleNamespace(AIR={name: CLEAR}, SKY=SUNRISE.sky, SETTLE={})


def smooth_edged(picture, scale):
    """The pen's line round a thing is opaque from its first touch, so its
    outside is ragged: soften the edge alone, colour and cover together."""
    cover = picture[..., 3:]
    held = np.dstack([picture[..., :3] * cover, cover]).astype(np.float32)
    soft = cv2.GaussianBlur(held, (0, 0), EDGE * scale)
    reach = 2 * round(2 * EDGE * scale) + 1
    around = np.ones((reach, reach), np.uint8)
    edge = (cv2.dilate(cover, around) - cv2.erode(cover, around) > 0.02)[..., None]
    held = np.where(edge, soft, held)
    return np.dstack([held[..., :3] / np.maximum(held[..., 3:], 1e-4), held[..., 3:]])


def kept(picture, size):
    """A painted layer at the size it is kept, made small with its
    see-through part."""
    im = Image.fromarray((np.clip(picture, 0, 1) * 255 + 0.5).astype(np.uint8))
    return im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")


def aboard(work, file, name):
    """A thing of the ship's, drawn with the pen."""
    layer = paint_scene.PanelLayer(work, f"deck-{file}")
    picture = paint_scene.painted(layer, name, AIR(name))
    if name == "ship":
        picture = contact.grounded(layer, picture)
    picture = smooth_edged(picture, layer.meta["scale"] / SCALE[name])
    x0, x1, r0, r1 = layer.meta["window"]
    return kept(picture, (round((x1 - x0) * SCALE[name]), round((r1 - r0) * SCALE[name])))


def sailed_through(work, name):
    """The sky, or something in it."""
    module, scale, light = aloft.MODULES[name], 2 * SCALE[name], None
    if name in aloft.RENDERED:
        stem = os.path.join(work, f"deck-{name}")
        with open(stem + "-meta.json") as f:
            scale = json.load(f)["scale"]
        light = np.load(stem + "-light.npy")
    picture = module.painted(Plain(module.WINDOW, scale, light))
    return kept(picture, tuple(round(n / scale * SCALE[name]) for n in picture.shape[1::-1]))


def made(work, name, files):
    if name in aloft.MODULES:
        return sailed_through(work, name)
    return in_a_row([aboard(work, file, name) for file in files])


def closes(frames):
    """Whether the last frame leads back into the first as smoothly as any
    leads to its next."""
    apart = lambda a, b: np.abs(np.asarray(a, np.float32) - np.asarray(b, np.float32)).mean()
    steps = [apart(a, b) for a, b in zip(frames, frames[1:])]
    return apart(frames[-1], frames[0]) <= 1.25 * max(steps)


def in_a_row(frames):
    """The pennant's loop as one strip: the page shows a frame at a time."""
    if len(frames) > 1 and not closes(frames):
        raise SystemExit(f"paint_deck: the loop of {len(frames)} frames jumps from its last to its first")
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
    for name in [n for n in o.only.split(",") if n] or [*frames, "sky"]:
        save(made(o.work, name, frames[name]), name, o.out)


if __name__ == "__main__":
    main()
