"""The story comic's world at night (chapter 7's end, the finale's start): what
it has that the map by day doesn't. scene.py lights its lamps, and, in a second
render, the Vale and the Spire's crystal; paint.py hands over both, painted.
The comic lays the differences over the first as small pictures of their own
(comic/backdrops/map.ts), cut to the boxes in comic/scenery/map-lights.ts.
"""
import json

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from brush import F, blur, mix, save, smooth
from layout import REGIONS, SPIRE

FRAME = (3600, 900)  # the comic's, in its units
SIZE = (2880, 720)   # its pictures'
# In the frame's units (map-lights.ts has the same): left, top, width, height.
VALE = (1265, 480, 450, 330)
CRYSTAL = (1700, 300, 200, 200)
WAY = (1470, 600, 560, 160)

#: What shines by day and should not glare by night: the rainbow, the water.
CALM = ("bow", "fount", "spray", "glow", "bulb")
#: The way from Coilworks back to the Vale, on the ground, south of the Spire.
TURNS = ((5.9, -5.7), (4.4, -5.6), (2.6, -5.5), (0.9, -5.9), (-0.9, -6.5), (-2.6, -6.9), (-4.0, -6.6), (-5.2, -5.9))


# ------------------------------------------------------------- in scene.py
def light_up(land, lamps):
    """Every lamp, window and flame `lamps` times as strong, and a warm pool
    of light where each of the seven stops is."""
    import bpy
    for m in bpy.data.materials:
        skin = m.node_tree.nodes.get("Principled BSDF") if m.node_tree else None
        if skin and not m.name.startswith(CALM):
            skin.inputs["Emission Strength"].default_value *= lamps
    for r in REGIONS[:7]:
        lamp(r.name, r.stop, land, 1.1, 45, "#ffb765")


def lamp(name, at, land, up, watts, colour, size=0.35):
    import bpy
    import kit
    one = bpy.data.lights.new(name, "POINT")
    one.energy, one.shadow_soft_size, one.color = watts, size, kit.NS["hexc"](colour)[:3]
    o = bpy.data.objects.new(name, one)
    o.location = (*at, land.ground(*at) + up)
    bpy.context.scene.collection.objects.link(o)


def way_back(step=0.42):
    """Points along TURNS, `step` apart."""
    p = np.array(TURNS, float)
    gone = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
    at = np.arange(0, gone[-1], step)
    return list(zip(np.interp(at, gone, p[:, 0]), np.interp(at, gone, p[:, 1])))


def kindle(land):
    """What the comic brings in: the Vale lit from its ring, in no Keeper's
    color, and the Spire's crystal."""
    vale = REGIONS[0].center
    for dx, dy, watts in ((0, 0, 190), (2.2, -1.0, 170), (-1.8, 1.5, 170), (1.0, 2.0, 120)):
        lamp("vale", (vale[0] + dx, vale[1] + dy), land, 2.2, watts, "#ffdf9e", 0.9)
    lamp("crystal", (SPIRE[0], SPIRE[1] - 0.4), land, 5.4, 120, "#a98bff", 0.5)


# ------------------------------------------------------------- in paint.py
def kindled():
    return np.asarray(Image.open("kindled.png").convert("RGB")).astype(F) / 255


def cut(img, box):
    h, w = img.shape[:2]
    x, y, bw, bh = (v * w / FRAME[0] for v in box)
    return img[round(y):round(y + bh), round(x):round(x + bw)]


def small(box):
    return tuple(round(v * SIZE[0] / FRAME[0]) for v in box[2:])


def added(lit, box, name):
    """What the lit picture shows in this box, thinning out to its edges."""
    img = cut(lit, box)
    y, x = np.mgrid[-1:1:img.shape[0] * 1j, -1:1:img.shape[1] * 1j].astype(F)
    save(img, smooth(1.0, 0.45, np.hypot(x, y)), f"painted/{name}.webp", 84, small(box))


def dots(name):
    """The way back: cream drops of light, each with a dark edge."""
    k = 4 * SIZE[0] / FRAME[0]
    x0, y0, w, h = WAY
    mask, edge = (Image.new("L", (round(w * k), round(h * k)), 0) for _ in range(2))
    for fx, fy in json.load(open("way-back.json")):
        x, y = (fx * FRAME[0] - x0) * k, (fy * FRAME[1] - y0) * k
        for im, r in ((mask, 4.8), (edge, 7.4)):
            ImageDraw.Draw(im).ellipse((x - r * k, y - r * 0.82 * k, x + r * k, y + r * 0.82 * k), fill=255)
    dot, ink = (np.asarray(m.filter(ImageFilter.GaussianBlur(1.2))).astype(F) / 255 for m in (mask, edge))
    glow = blur(dot, 7 * k) * 0.9
    alpha = np.maximum(ink * 0.85, glow)
    img = mix(mix(np.broadcast_to(np.array([1, 0.86, 0.6], F), (*dot.shape, 3)), np.array([0.07, 0.06, 0.17], F), ink), np.array([1, 0.96, 0.86], F), dot)
    save(img, alpha, f"painted/{name}.webp", 88, small(WAY))


def ship(night, lit, mist, thick):
    """`mist`, `thick`: the eighth land's, which no one has seen into yet."""
    moonlit = mist * np.array([0.42, 0.43, 0.66], F)
    # (Under 92 the open sea breaks into squares.)
    save(mix(night, moonlit, thick), None, "painted/map-night.webp", 92, SIZE)
    veiled = mix(lit, moonlit, thick)
    added(veiled, VALE, "map-vale-light")
    added(veiled, CRYSTAL, "map-spire-light")
    dots("map-way-back")
