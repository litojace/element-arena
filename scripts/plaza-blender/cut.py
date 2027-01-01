"""Turns painted parts into the pictures the game loads, in the boxes and
under the names it already knows (apps/client/src/plaza/painted/manifest.json).

  python cut.py <work folder> <out folder> sprites <key> [<key> ...]
  python cut.py <work folder> <out folder> ground <part> <today's ground>

Sprites keep today's key, box and anchor. The ground part is laid over
today's ground, its rim melted into it, and gets the shade of what stands still.
"""
import json
import os
import sys

import plazakit  # noqa: F401
import numpy as np
from PIL import Image, ImageDraw
from render_plaza import file_name
from scipy import ndimage as nd

from plaza import marks, seam

PER_PX = 2          # a sprite's pixels to one of the world's
MARGIN = 300        # the ground picture reaches so far past the map's edges
MELT = 46           # px, how wide a part's rim melts into the ground round it
SHADE = 0.28        # hub-art/ground-shadow.ts PLAZA_SHADOW_ALPHA
JOINT = 0.045         # how much darker than its stones a joint may be
RIM, RIM_TONE = 0.80, 0.42   # a crown's edge: how much it covers, how bright beside the leaves
# Ground of today's the trial leaves as it is, and the room round it.
STAYS = dict(pitch=(28, 28, 24, 24), stage=(14, 14, 14, 50))
QUALITY = dict(quality=86, method=6)


def halved(image, size):
    """Smaller, its color weighed by its cover, so no dark rim comes in."""
    a = np.asarray(image, np.float32) / 255
    a[..., :3] *= a[..., 3:]
    small = np.dstack([np.asarray(Image.fromarray(a[..., i]).resize(size, Image.LANCZOS)) for i in range(4)])
    small[..., :3] /= np.maximum(small[..., 3:], 1e-3)
    return np.clip(small, 0, 1)


def picture(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


def rimmed(a):
    """Leaves on a lawn: the whole crown, not each leaf, gets a soft edge in
    its own deep color, which also closes the pinholes in it."""
    whole = nd.gaussian_filter(a[..., 3], 2.0)
    under = np.clip((whole - 0.10) / 0.22, 0, 1) * RIM
    weight = np.maximum(nd.gaussian_filter(a[..., 3], 3.0), 1e-3)[..., None]
    deep = nd.gaussian_filter(a[..., :3] * a[..., 3:], (3.0, 3.0, 0)) / weight * RIM_TONE
    cover = a[..., 3] + under * (1 - a[..., 3])
    color = (a[..., :3] * a[..., 3:] + deep * (under * (1 - a[..., 3]))[..., None]) / np.maximum(cover, 1e-3)[..., None]
    return np.dstack([np.clip(color, 0, 1), cover])


def oval_shade(shape, scale, x, y, rx, ry, soft):
    """How much of the light an overhead thing takes from the ground: a full
    middle whose rim eases out over `soft` px."""
    h, w = shape
    v, u = np.mgrid[0:h, 0:w].astype(np.float32) / scale
    inside = (1 - np.hypot((u - x) / rx, (v - y) / ry)) * min(rx, ry)
    t = np.clip(inside / soft + 0.5, 0, 1)
    return t * t * (3 - 2 * t)


def sprite(layout, work, out, key):
    s = layout["sprites"][key]
    size = round(s["w"] * PER_PX), round(s["h"] * PER_PX)
    a = halved(Image.open(os.path.join(work, file_name(key) + ".png")).convert("RGBA"), size)
    if key.startswith(("can:", "bush:")):
        a = rimmed(a)
    if key.startswith("can:"):
        a[..., 3] = seam.let_go(a[..., 3], s["ay"], s["ax"], PER_PX)
    if key.startswith("fountain-basin"):
        # The basin carries its own shade: nothing else draws it.
        rx, ry, wall = (int(v) for v in key.split(":")[1:])
        shade = SHADE * oval_shade(a.shape[:2], PER_PX, s["ax"], s["ay"] + wall + 3, rx + 9, ry + 6, 6)
        cover = a[..., 3] + shade * (1 - a[..., 3])
        a[..., :3] *= (a[..., 3] / np.maximum(cover, 1e-3))[..., None]
        a[..., 3] = cover
    # A crown hides its trunk's top; any other side cut off is a fault.
    top = 0 if key.startswith("trunk") else a[0, :, 3].max()
    edge = max(top, a[-1, :, 3].max(), a[:, 0, 3].max(), a[:, -1, 3].max())
    name = s.get("file", f"plaza-{file_name(key)}.webp")
    picture(a).save(os.path.join(out, name), **QUALITY, exact=False)
    print(f"{key}: {name} {size} {os.path.getsize(os.path.join(out, name)) / 1024:.0f} KB" + (f"  CUT AT ITS BOX ({edge:.2f})" if edge > 0.1 else ""))


def plan_shade(shape, corners, soft):
    """The same for a thing whose plan has corners (px of the map)."""
    big = Image.new("L", (shape[1], shape[0]))
    ImageDraw.Draw(big).polygon([(x + MARGIN, y + MARGIN) for x, y in corners], fill=255)
    return nd.gaussian_filter(np.asarray(big, np.float32) / 255, soft / 2)


def still_shades(layout, ground):
    """The shade of everything that stands still, straight under it
    (plaza-still-shadows.ts), as an overhead sun leaves it: soft at its rim,
    a little deeper where the thing meets the ground."""
    dark = np.zeros(ground.shape[:2], np.float32)

    def under(x, y, rx, ry, soft, deep=1.0):
        x0, y0 = int(x + MARGIN - rx - 12), int(y + MARGIN - ry - 12)
        w, h = int(2 * rx + 24), int(2 * ry + 24)
        part = np.s_[max(0, y0):y0 + h, max(0, x0):x0 + w]
        shade = SHADE * deep * oval_shade((h, w), 1, x + MARGIN - x0, y + MARGIN - y0, rx, ry, soft)[max(0, -y0):, max(0, -x0):]
        shade = shade[: dark[part].shape[0], : dark[part].shape[1]]
        dark[part] = 1 - (1 - dark[part]) * (1 - shade)

    for t in layout["trees"]:
        rx = 45 if t["kind"] == "pine" else 64
        under(t["x"], t["y"] + 2, rx, rx * 18 / 48, 12)
        under(t["x"], t["y"] - 2, 19, 9, 7, 0.7)
    for plan in layout["houseShadows"]:
        dark = 1 - (1 - dark) * (1 - SHADE * plan_shade(dark.shape, plan, 6))
    for things, rx, ry in ((layout["bushes"], 34, 13), (layout["rocks"], 24, 9), (layout["lamps"], 12, 6), (layout["benches"], 44, 11), (layout["floodlights"], 18, 7), ([layout["board"]], 78, 13), ([layout["leader"]], 88, 14)):
        for o in things:
            under(o["x"], o["y"] - ry / 2, rx, ry, 5)
    return dark


def calmed(color):
    """The ground stays quieter than the champions on it: between stones,
    what is darker than round it eases toward `JOINT`, never past it. Grass,
    pads, the track and all that is lighter stay as they are."""
    light = color @ np.float32([0.2126, 0.7152, 0.0722])
    below = np.maximum(nd.gaussian_filter(light, 14) - light, 0)
    red, green, blue = np.moveaxis(color, -1, 0)
    # Stone and sand are a pale brown: red over green over blue, and close.
    stone = np.clip((red - green) / 0.03, 0, 1) * np.clip((green - blue) / 0.03, 0, 1) * np.clip((0.62 - (red - blue) / np.maximum(red, 1e-3)) / 0.12, 0, 1)
    stone = nd.gaussian_filter(nd.grey_opening(stone, 3), 0.8)
    lifted = (below - JOINT * np.tanh(below / JOINT)) * stone
    return np.clip(color * (1 + lifted / np.maximum(light, 1e-3))[..., None], 0, 1)


def beyond(x, y, box, room):
    """How far outside a box of the map each place is, `room` px let round it
    on its left, right, top and bottom."""
    left, right, top, bottom = room
    return np.maximum.reduce(np.broadcast_arrays(box["x0"] - left - x, x - box["x1"] - right, box["y0"] - top - y, y - box["y1"] - bottom))


def ground(layout, work, out, part, today):
    with open(os.path.join(work, part + "-meta.json")) as f:
        x0, x1, y0, y1 = json.load(f)["window"]
    base = np.asarray(Image.open(today).convert("RGBA"), np.float32) / 255
    size = round(x1 - x0), round(y1 - y0)
    new = halved(Image.open(os.path.join(work, part + ".png")).convert("RGBA"), size)
    h, w = size[1], size[0]
    dark = still_shades(layout, base)
    row, col = np.arange(h, dtype=np.float32)[:, None], np.arange(w, dtype=np.float32)[None]
    rim = np.minimum.reduce([np.broadcast_to(v, (h, w)) for v in (row, h - 1 - row, col, w - 1 - col)]) / MELT
    # What the trial has not remade yet keeps its place, with its own rim.
    x, y = col + x0, row + y0
    away = np.minimum.reduce([beyond(x, y, layout[name], room) for name, room in STAYS.items()])
    keep = np.clip(np.minimum(rim, away / 6), 0, 1)
    keep = nd.gaussian_filter(keep, 1.0)[..., None]
    top, left = int(y0 + MARGIN), int(x0 + MARGIN)
    here = np.s_[top:top + h, left:left + w]
    lit = calmed(new[..., :3]) * (1 - dark[here])[..., None]
    base[here][..., :3] = base[here][..., :3] * (1 - keep) + lit * keep
    spot = layout["photo"]
    if x0 < spot["x"] < x1 and y0 < spot["y"] < y1:
        base[..., :3] = marks.ring(base[..., :3], spot["x"] + MARGIN, spot["y"] + MARGIN)
    path = os.path.join(out, "plaza-ground.webp")
    picture(base).save(path, quality=84, method=6)
    print(f"ground: {os.path.getsize(path) / 1024:.0f} KB")


def main(work, out, what, *names):
    with open(os.path.join(work, "layout.json")) as f:
        layout = json.load(f)
    if what == "ground":
        ground(layout, work, out, names[0], names[1])
    else:
        for key in names:
            sprite(layout, work, out, key)


if __name__ == "__main__":
    main(*sys.argv[1:])
