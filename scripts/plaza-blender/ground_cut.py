"""The map's ground in one picture: the modeled tiles melted together, the
shade of what stands still, what stands past the map's edge, the chalk. Open
along the river, whose water is live."""
import json
import os

import plazakit  # noqa: F401
import cutting
import numpy as np
from cutting import SHADE, halved, oval_shade, picture
from PIL import Image, ImageDraw
from scipy import ndimage as nd

from plaza import chalk, marks, river

MARGIN = 300        # the picture reaches so far past the map's edges
JOINT = 0.045       # how much darker than its stones a joint may be
# What stands past the map's edge: its shade, across and deep, and how full.
AROUND = {
    "tree": (64, 24, 1), "pine": (45, 17, 1), "bush": (34, 13, 1), "rock": (24, 9, 1), "lamp": (12, 6, 1),
    "bench": (44, 11, 1), "gazebo": (0, 0, 0), "picnic": (0, 0, 0), "balloon": (38, 10, 0.57),
}
GAZEBO = (-46, 112, 62)     # its middle, px behind its anchor, and its shade


def plan_shade(shape, corners, soft):
    """The same for a thing whose plan has corners (px of the map)."""
    big = Image.new("L", (shape[1], shape[0]))
    ImageDraw.Draw(big).polygon([(x + MARGIN, y + MARGIN) for x, y in corners], fill=255)
    return nd.gaussian_filter(np.asarray(big, np.float32) / 255, soft / 2)


def still_shades(layout, shape):
    """The shade of everything that stands still, straight under it
    (plaza-still-shadows.ts), as an overhead sun leaves it: soft at its rim,
    a little deeper where the thing meets the ground."""
    dark = np.zeros(shape, np.float32)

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
    for p in layout["around"]:
        if p["kind"] == "gazebo":
            away, rx, ry = GAZEBO
            under(p["x"], p["y"] + away * p["s"], rx * p["s"], ry * p["s"], 8)
        rx, ry, deep = AROUND[p["kind"]]
        if rx:
            under(p["x"], p["y"] - ry / 2 + 4, rx * p["s"], ry * p["s"], 5 if rx < 40 else 12, deep)
    for plan in layout["houseShadows"]:
        dark = 1 - (1 - dark) * (1 - SHADE * plan_shade(dark.shape, plan, 6))
    pitch, led, floor = layout["pitch"], layout["led"], layout["stage"]["y0"]
    score = dict(x=(pitch["x0"] + pitch["x1"]) / 2, y=pitch["y0"] - 6)
    speakers = [dict(x=x, y=floor - 1) for x in (led["x0"] - 50, led["x1"] + 50)]
    gate, photo, start = layout["gate"], layout["photo"], layout["start"]
    feet = [dict(x=at["x"] + side, y=at["y"]) for at, span in ((gate, 70), (photo, 80)) for side in (-span, span)]
    feet += [dict(x=start["x"], y=y) for y in (start["far"], start["near"])]
    for things, rx, ry in (([score], 126, 10), (speakers, 27, 11), (layout["bushes"], 34, 13), (layout["rocks"], 24, 9), (layout["lamps"], 12, 6), (layout["benches"], 44, 11), (layout["floodlights"], 18, 7), ([layout["board"]], 78, 13), ([layout["leader"]], 88, 14), ([layout["cafe"]], 122, 18), ([layout["photoCamera"]], 18, 6), (feet, 13, 6)):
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


def tile(work, name):
    """One modeled tile, a pixel to a px of the world, and where it lies."""
    with open(os.path.join(work, name + "-meta.json")) as f:
        x0, x1, y0, y1 = json.load(f)["window"]
    size = round(x1 - x0), round(y1 - y0)
    a = halved(Image.open(os.path.join(work, name + ".png")).convert("RGBA"), size)
    return a[..., :3], round(x0 + MARGIN), round(y0 + MARGIN)


def melted(tiles, shape):
    """All tiles in one picture: where two lie over each other, one eases
    into the other."""
    total, weight = np.zeros((*shape, 3), np.float32), np.zeros(shape, np.float32)
    for color, left, top in tiles:
        h, w = color.shape[:2]
        near = lambda n: np.minimum(np.arange(n), np.arange(n)[::-1]).astype(np.float32) + 0.5
        keep = np.minimum(near(h)[:, None], near(w)[None]) ** 2
        here = np.s_[top:top + h, left:left + w]
        total[here] += calmed(color) * keep[..., None]
        weight[here] += keep
    bare = int((weight == 0).sum())
    if bare:
        raise SystemExit(f"ground_cut.py: {bare} px of the ground lie under no tile")
    return total / weight[..., None]


def laid(base, a, left, top):
    """Lays a picture with soft edges over the base, cut at its borders."""
    h, w = base.shape[:2]
    y0, x0, y1, x1 = max(0, top), max(0, left), min(h, top + a.shape[0]), min(w, left + a.shape[1])
    if y1 <= y0 or x1 <= x0:
        return
    over, under = a[y0 - top:y1 - top, x0 - left:x1 - left], base[y0:y1, x0:x1]
    cover = over[..., 3:] + under[..., 3:] * (1 - over[..., 3:])
    under[..., :3] = (over[..., :3] * over[..., 3:] + under[..., :3] * under[..., 3:] * (1 - over[..., 3:])) / np.maximum(cover, 1e-4)
    under[..., 3:] = cover


def stood(base, layout, work, key, x, y, k=1.0):
    """Lays a painted sprite into the ground, its anchor at (x, y), `k` its size."""
    s = layout["sprites"][key]
    left, top = x + MARGIN - s["ax"] * k, y + MARGIN - s["ay"] * k
    small = halved(picture(cutting.sprite(layout, work, key)), (round(s["w"] * k), round(s["h"] * k)))
    laid(base, small, round(left), round(top))


def bridged(base, layout, work):
    """The river's rows open for the live water, a soft shade on it under
    each footbridge, then the bridges."""
    a, b = (row + MARGIN for row in river.opening(layout))
    base[a:b, :, 3] = 0
    for x in layout["river"]["bridges"]:
        half = river.HALF + 7
        shade = np.zeros((b - a, 2 * half + 12, 4), np.float32)
        across = np.abs(np.arange(shade.shape[1]) - shade.shape[1] / 2 + 0.5)
        shade[..., 3] = SHADE * np.clip((half - across) / 6, 0, 1)
        laid(base, shade, x + MARGIN - shade.shape[1] // 2, a)
        stood(base, layout, work, "footbridge", x, 2)


def ground(layout, work, out, names):
    shape = tuple(round(side + 2 * MARGIN) for side in layout["size"][::-1])
    color = melted([tile(work, name) for name in names], shape) * (1 - still_shades(layout, shape))[..., None]
    spot = layout["photo"]
    color = marks.ring(color, spot["x"] + MARGIN, spot["y"] + MARGIN)
    color = chalk.mark(color, layout["pitch"], MARGIN)
    base = np.dstack([color, np.ones(shape, np.float32)]).astype(np.float32)
    bridged(base, layout, work)
    for p in sorted(layout["around"], key=lambda p: p["y"]):
        for key, up, k in p["pictures"]:
            stood(base, layout, work, key, p["x"], p["y"] - up, k)
    path = os.path.join(out, "plaza-ground.webp")
    picture(base).save(path, quality=84, method=6)
    print(f"ground: {os.path.getsize(path) / 1024:.0f} KB")
