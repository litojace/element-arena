"""Paints over a den's renders with the comic's brush (comic-blender/
paint_scene.py) and saves them as the Lobby's pictures.

  python paint_den.py <work folder> <den> <out folder> [--only wall,window]
  python paint_den.py <work folder> <den> --look     ->  <work>/look.png"""
import argparse
import importlib
import os
import sys
from dataclasses import replace
from types import SimpleNamespace

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import comickit  # noqa: E402,F401
import cv2  # noqa: E402
import fog_brush  # noqa: E402
import numpy as np  # noqa: E402
import paint as trail  # noqa: E402
import paint_scene  # noqa: E402
from noise import rgb  # noqa: E402
from PIL import Image  # noqa: E402
from pictures import wanted  # noqa: E402
from whole import cut_sides  # noqa: E402

SKIED, PIECE = "far", "piece"  # the brush's names for a picture with the sky behind it, and for one cut out
EDGE = 0.45  # how softly a silhouette ends, in pixels of the kept picture
DIM_ROWS = 90, 320  # a dimmed top is darkest down to the first of these rows, and gone at the second
CLOUD = "#b7b7d4", "#f0e8e8", "#fffbf2"  # a cloud's shade, body and light by day, as in the story
SHADE = "#3a2436"  # the kit's own dark, where things meet (kit.py painted)


def brushed(layer, air, how):
    return paint_scene.painted(layer, how, SimpleNamespace(AIR={how: air.ROOM}, SKY=air.SKY, SETTLE={}))


def clouded(layer, air, work, name):
    """A cloud of fog alone, in the story's tones."""
    clear = replace(air.ROOM, sea=CLOUD, least=0.0, most=0.0)
    none = np.zeros(layer.shape, np.float32)
    body, cover = fog_brush.Fog(layer, np.load(os.path.join(work, name + "-light.npy")), None).over(clear, np.zeros((*layer.shape, 3), np.float32), none)
    return np.dstack([trail.finish(layer, clear, body, none), cover]).astype(np.float32)


def dimmed(picture, share, window, scale):
    """The ceiling and the top of the wall darker by `share` (a den's
    air.TOP_DIM), so that the Lobby's top bar stands out before them."""
    row = window[2] + (np.arange(picture.shape[0], dtype=np.float32) + 0.5) / scale
    top, gone = DIM_ROWS
    keep = 1 - share * (1 - np.clip((row - top) / (gone - top), 0, 1))
    return np.dstack([picture[..., :3] * keep[:, None, None], picture[..., 3:]]).astype(np.float32)


def soft_edged(picture, scale):
    """The pen's line round a thing is opaque from its first touch, so its
    outside is ragged: soften the edge alone, color and cover together (as
    welcome-blender/paint_deck.py does)."""
    cover = picture[..., 3:]
    held = np.dstack([picture[..., :3] * cover, cover]).astype(np.float32)
    soft = cv2.GaussianBlur(held, (0, 0), EDGE * scale)
    around = np.ones((2 * round(2 * EDGE * scale) + 1,) * 2, np.uint8)
    edge = (cv2.dilate(cover, around) - cv2.erode(cover, around) > 0.02)[..., None]
    held = np.where(edge, soft, held)
    return np.dstack([held[..., :3] / np.maximum(held[..., 3:], 1e-4), held[..., 3:]])


def shaded(picture, shade, window, scale):
    """The piece over the soft shadow it lays on the wall."""
    cover = picture[..., 3]
    right, down = shade.right * scale, shade.down * scale
    thrown = cv2.warpAffine(cover, np.float32([[1, 0, right], [0, 1, down]]), cover.shape[::-1])
    thrown = cv2.GaussianBlur(thrown, (0, 0), shade.soft * scale) * shade.strong
    if shade.clear:
        rows, cols = np.mgrid[0:cover.shape[0], 0:cover.shape[1]].astype(np.float32) / scale
        x, row, c = cols + window[0], rows + window[2], shade.clear
        inside = np.minimum.reduce([x - c.x0, c.x1 - x, row - c.r0, c.r1 - row])
        thrown *= 1 - np.clip(inside / 3 + 0.5, 0, 1)
    whole = cover + thrown * (1 - cover)
    mine = (cover / np.maximum(whole, 1e-4))[..., None]
    return np.dstack([picture[..., :3] * mine + rgb(SHADE) * (1 - mine), whole]).astype(np.float32)


def kept(work, picture, air):
    """A picture painted, at the size it is kept; what shows through it is
    made small together with its color."""
    layer = paint_scene.PanelLayer(work, picture.name)
    if picture.clouds:
        out = clouded(layer, air, work, picture.name)
    else:
        out = brushed(layer, air, SKIED if picture.whole else PIECE)
    if picture.whole and air.TOP_DIM:
        out = dimmed(out, air.TOP_DIM, layer.meta["window"], layer.scale)
    if not picture.whole and not picture.clouds:
        out = soft_edged(out, layer.scale / picture.scale)
    if picture.shade:
        out = shaded(out, picture.shade, layer.meta["window"], layer.scale)
    w = picture.window
    size = round((w.x1 - w.x0) * picture.scale), round((w.r1 - w.r0) * picture.scale)
    im = Image.fromarray((np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8))
    if picture.whole:
        return im.resize(size, Image.LANCZOS)
    return im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("den")
    a.add_argument("out", nargs="?")
    a.add_argument("--only", default="")
    a.add_argument("--look", action="store_true")
    o = a.parse_args()
    air = importlib.import_module(o.den + ".air")
    if o.look:
        layer = paint_scene.PanelLayer(o.work, "look")
        out = dimmed(brushed(layer, air, SKIED), air.TOP_DIM, layer.meta["window"], layer.scale)
        paint_scene.save(out, os.path.join(o.work, "look.png"))
        return
    os.makedirs(o.out, exist_ok=True)
    cut = []
    for picture in wanted(o.den, o.only):
        im = kept(o.work, picture, air)
        file = os.path.join(o.out, f"den-{o.den}-{picture.name}.webp")
        im.save(file, quality=picture.quality, method=6, alpha_quality=80)
        print(f"{picture.name}: {im.width}x{im.height}, {im.width * im.height / 1e6:.2f} MP, {os.path.getsize(file) / 1024:.0f} KB", flush=True)
        if not picture.whole:
            cut += [f"{picture.name} ({side})" for side in cut_sides(im) if side not in picture.reaches]
    if cut:
        raise SystemExit(f"{o.den}: cut off by their own pictures: {', '.join(cut)}. Give them room in modeled/{o.den}.json, or name the side in the picture's `reaches`")


if __name__ == "__main__":
    main()
