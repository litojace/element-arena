"""Paints over one rendered layer of a trail: the painter's light, haze that
grows with distance, the thin warm pen, the sky, soft clouds and paper.

  python paint.py <work folder> ground|far[-before]   ->  <work>/<layer>.png

Reads what model.py left in the work folder. Widths are in painting units, so
a small test picture and the full one look the same.
"""
import importlib
import json
import os
import sys
from dataclasses import dataclass

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

from kinds import CLOUDSEA, FIRE, GRASS, GROUND, LAMP, PAVING, SOFT, THING, WATER
from noise import fbm, mix, rgb, smooth, to_screen

F = np.float32


@dataclass(frozen=True)
class Air:
    """A layer's air: what its haze looks like and where it begins and ends
    (in Blender units away from the road), and how the light is tinted."""
    haze: str
    near: float
    far: float
    least: float
    most: float
    lift: str
    warm: str
    pen: float = 1.0  # how heavy the pen is: lighter on what is far
    sun: tuple = (0.34, 0.22, 0.04)    # what the light adds where it falls
    shade: tuple = (0.03, 0.01, 0.07)  # and where it doesn't
    rich: float = 1.05                 # how rich the colours are
    bloom: float = 0.0                 # how far lamps shine into the air
    ink: tuple = (0.135, 0.075, 0.075)  # the pen, over a little of what it crosses
    under: float = 0.22
    west: tuple = ()  # night still lies in the west: until x, day from x, what it leaves of each colour
    sea: tuple = ()  # a sea of cloud: its shade, its body and its light
    hued: float = 0.0  # how much of a colored light's own hue that sea keeps
    melt: tuple = ()  # the rows over which the ground's far edge melts away
    wander: float = 1.0  # how far the brush strays; 0 where walls and rails are straight


@dataclass(frozen=True)
class Sky:
    """The sky from its top to the horizon, the sun's glow and the clouds'
    shade, middle and light. `bottom` is the row the horizon colour ends on."""
    colours: tuple
    bottom: float
    glow: str
    glow_at: tuple
    cloud: tuple
    veil: str = "#ffffff"
    stars: int = 0  # how many
    stars_from: float = 0.0  # the row they begin at
    drift: float = 70.0  # how far, in rows, its colours wander up and down
    veils: float = 0.38  # how thick the long thin veils of cloud are
    west: tuple = ()  # another sky in the west: until x, all this one from x, that sky


class Layer:
    """One render, read back: the picture and what the pen follows."""

    def __init__(self, work, name):
        stem = os.path.join(work, name)
        with open(stem + "-meta.json") as f:
            self.meta = json.load(f)
        self.scale = self.meta["scale"]
        light = np.load(stem + "-light.npy").astype(F)
        self.normal = np.load(stem + "-normal.npy")
        ident, self.depth, kind = np.moveaxis(np.load(stem + "-ids.npy"), -1, 0)
        self.ident, self.kind = ident, np.round(kind).astype(np.int8)
        self.shape = self.kind.shape
        self.alpha = self.calm(np.clip(light[..., 3], 0, 1))
        self.colour = np.clip(to_screen(light[..., :3] / np.maximum(self.alpha, 1e-3)[..., None]), 0, 1).astype(F)

    def calm(self, alpha):
        """Light alone against the sky (GLASS, which `ids` leaves out): the
        render takes the grain out of its colour but not out of how much of
        the sky it covers. Smoothed here, away from the edges of things."""
        r = max(2, round(1.5 * self.scale))
        sky = cv2.erode((self.kind == 0).astype(np.uint8), np.ones((2 * r + 1, 2 * r + 1), np.uint8)).astype(F)
        if not (sky * alpha).any():
            return alpha
        even = self.blur(alpha * sky, 2.0) / np.maximum(self.blur(sky, 2.0), 1e-3)
        return np.where(sky > 0, even, alpha).astype(F)

    def blur(self, a, units):
        return cv2.GaussianBlur(a.astype(F), (0, 0), max(0.3, units * self.scale))

    def cloudy(self, units, seed, octaves=4):
        """Noise with blobs so many painting units wide."""
        h, w = (n / self.scale / units for n in self.shape)
        return fbm(self.shape, (h, w), seed, octaves)

    def away(self, camera):
        """How far beyond the road each point lies, in Blender units."""
        x0, x1, r0, r1 = self.meta["window"]
        middle = camera.y_at((r0 + r1) / 2)
        # the camera stands AWAY back from the window's middle, along its view
        rows = (np.arange(self.shape[0], dtype=F)[:, None] + 0.5) / self.scale + r0
        up = ((r0 + r1) / 2 - rows) / 100.0
        along = np.where(self.depth > 0, self.depth, 1e3) - self.meta["back"]
        return middle + along * camera.cos + up * camera.sin


# ---------------------------------------------------------------- the pen
STROKE = 4.5  # the shortest line a pen draws, in painting units


def strokes(lines, shortest):
    """Of what the render's edges give, the lines a hand would draw: a crease
    just deep enough here and there comes out as a row of dots, left out."""
    _, name, box, _ = cv2.connectedComponentsWithStats(lines.astype(np.uint8), connectivity=8)
    long = np.maximum(box[:, cv2.CC_STAT_WIDTH], box[:, cv2.CC_STAT_HEIGHT]) >= shortest
    long[0] = False
    return long[name]


def pen(layer, weight):
    """Where the pen goes: round every thing where it stands before something
    else, thinner inside it, thinnest along its folds, and lightly along the
    crest of a hill. Never on grass, clouds or the sky."""
    h, w = layer.shape
    outline, inner, fold, crest = (np.zeros((h, w), bool) for _ in range(4))
    for ax in (0, 1):
        a = [slice(None)] * 2
        b = [slice(None)] * 2
        a[ax], b[ax] = slice(1, None), slice(None, -1)
        a, b = tuple(a), tuple(b)
        depth = np.where(layer.depth > 0, layer.depth, 1e3)
        jump = depth[a] - depth[b]
        nearer = np.where(jump < 0, layer.kind[a], layer.kind[b])
        further = np.where(jump < 0, layer.kind[b], layer.kind[a])
        other = np.abs(layer.ident[a] - layer.ident[b]) > 1e-4
        thing = np.isin(nearer, (THING, LAMP, PAVING)) & (further != GRASS)
        bend = 1 - (layer.normal[a] * layer.normal[b]).sum(-1)
        put = lambda m, on: m[a].__ior__(on)
        put(outline, thing & (nearer != PAVING) & other & (np.abs(jump) > 0.05))
        put(inner, thing & (np.abs(jump) > np.where(nearer == PAVING, 0.03, 0.055) * max(1, 1.3 / layer.scale)))
        put(fold, thing & (bend > 0.6) & ~other)
        put(crest, (nearer == GROUND) & ~np.isin(further, (GRASS, WATER)) & (np.abs(jump) > 0.6))
    inner &= ~outline
    drawn = strokes(outline | inner | fold, STROKE * layer.scale)
    outline, inner, fold = outline & drawn, inner & drawn, fold & drawn
    s = lambda mask, width: np.clip(width * weight * layer.scale / 2 + 0.6 - nd.distance_transform_edt(~mask), 0, 1).astype(F) if mask.any() else np.zeros((h, w), F)
    # a hand presses harder here and lighter there
    press = 0.75 + 0.5 * layer.cloudy(60, 61, 3)
    return np.clip(np.maximum.reduce([s(outline, 1.7) * 0.86, s(inner, 1.0) * 0.46, s(fold, 0.8) * 0.30, s(crest, 1.1) * 0.40]) * press * weight ** 0.5, 0, 1)


# -------------------------------------------------------- light and air
def light(layer, air):
    """The painter's light: richer colour, gold where the sun falls, lilac in
    the shade."""
    img = layer.colour
    lum = img.mean(-1, keepdims=True)
    img = lum + (img - lum) * air.rich
    n = layer.normal
    sun = layer.blur(np.clip(-n[..., 0] * 0.62 - n[..., 1] * 0.12 + n[..., 2] * 0.55, -1, 1), 0.8)[..., None]
    img = img * (1 + np.clip(sun - 0.35, 0, 1) * np.array(air.sun, F)) + np.clip(0.2 - sun, 0, 1) * np.array(air.shade, F)
    img = img * mix(np.ones(3, F), rgb(air.warm), 0.7) + rgb(air.lift) * 0.6
    # deep shade never goes to black: it takes the sky's lilac
    dark = smooth(0.34, 0.0, img.mean(-1))
    return np.clip(mix(img, img * 0.72 + rgb("#5b4660") * 0.28, dark), 0, 1)


def bloom(layer, air, img):
    """What shines spreads into the air round it: a tight halo and a wide one."""
    if not air.bloom:
        return img
    lit = layer.colour * (((layer.kind == LAMP) + 0.35 * (layer.kind == FIRE)) * smooth(0.80, 1.0, layer.colour.max(-1)))[..., None]
    halo = sum(np.dstack([layer.blur(lit[..., i], units) for i in range(3)]) * k for units, k in ((3.5, 0.55), (14, 0.9), (42, 1.5)))
    return 1 - (1 - img) * (1 - np.clip(halo * air.bloom, 0, 0.9))


def melted(layer, air, alpha):
    """The ground's far edge, gone where it meets the far picture's own sea."""
    if not air.melt:
        return alpha
    rows = np.arange(layer.shape[0], dtype=F)[:, None] / layer.scale + layer.meta["window"][2]
    wander = (layer.cloudy(90, 97, 3) - 0.5) * 14
    soft = np.isin(layer.kind, (0, GROUND, WATER, CLOUDSEA))
    return np.where(soft, alpha * smooth(air.melt[0], air.melt[1], rows + wander), alpha)


def haze(layer, air, camera):
    far = layer.away(camera)
    return (air.least + (air.most - air.least) * smooth(air.near, air.far, far)) * (layer.depth > 0)


def daybreak(layer, until, whole):
    """How far into the day each column lies, between two places across."""
    cols = np.arange(layer.shape[1], dtype=F) / layer.scale + layer.meta["window"][0]
    return np.broadcast_to(smooth(until, whole, cols)[None, :, None], (*layer.shape, 1))


def western_night(layer, air, img):
    """Dims what still lies in the night."""
    if not air.west:
        return img
    until, whole, left = air.west
    return img * mix(np.array(left, F), np.ones(3, F), daybreak(layer, until, whole))


def finish(layer, air, img, ink):
    """The brush's wander, a little sharpening, the pen and the paper."""
    h, w = layer.shape
    u, v = np.meshgrid(np.arange(w, dtype=F), np.arange(h, dtype=F))
    drift = lambda seed: (layer.cloudy(24, seed, 2) - 0.5) * 2.0 * layer.scale * air.wander
    img = cv2.remap(img.astype(F), u + drift(31), v + drift(32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    img = np.clip(img + (img - cv2.GaussianBlur(img, (0, 0), 1.2 * layer.scale)) * 0.40, 0, 1)
    img = mix(img, np.clip(img * air.under + np.array(air.ink, F), 0, 1), ink)
    paper = 1 + (layer.cloudy(5, 77, 3) - 0.5)[..., None] * 0.045 + (layer.cloudy(260, 78, 4) - 0.5)[..., None] * 0.07
    return np.clip(img * paper, 0, 1)


# ---------------------------------------------------------------- the sky
def paint_sky(layer, sky):
    h, w = layer.shape
    x0, _, r0, _ = layer.meta["window"]
    rows = np.arange(h, dtype=F) / layer.scale + r0
    cols = np.arange(w, dtype=F) / layer.scale + x0
    at = np.linspace(0, sky.bottom, len(sky.colours))
    down = rows[:, None] + (layer.cloudy(420, 91, 4) - 0.5) * sky.drift
    img = np.stack([np.interp(down, at, [rgb(c)[i] for c in sky.colours]) for i in range(3)], -1).astype(F)
    # long thin veils of cloud, high up
    veil = fbm((h, w), (h / layer.scale / 26, w / layer.scale / 420), 93, 5)
    img = mix(img, rgb(sky.veil), smooth(0.56, 0.78, veil) * smooth(sky.bottom * 0.95, sky.bottom * 0.3, down) * sky.veils)
    if sky.stars:
        img = paint_stars(layer, sky, img, rows, cols)
    gx, gy, reach = sky.glow_at
    d = np.hypot((cols[None] - gx) / 1.6, rows[:, None] - gy) / reach
    return mix(img, rgb(sky.glow), np.exp(-(d ** 2) * 2.2) * 0.75)


def paint_skies(layer, sky):
    """The sky with its clouds, and the other one it gives way to in the west."""
    img = paint_clouds(layer, sky, paint_sky(layer, sky))
    if not sky.west:
        return img
    until, whole, other = sky.west
    return mix(paint_clouds(layer, other, paint_sky(layer, other)), img, daybreak(layer, until, whole))


def paint_stars(layer, sky, img, rows, cols):
    """Stars: most of them faint, fewer toward the horizon, none where the sky is bright."""
    r = np.random.default_rng(94)
    out = np.zeros(layer.shape, F)
    x, y = r.uniform(cols[0], cols[-1], sky.stars), sky.stars_from + (sky.bottom * 0.9 - sky.stars_from) * r.random(sky.stars) ** 1.4
    for px, py, size in zip(x, y, 0.35 + 0.9 * r.random(sky.stars) ** 5):
        at = (int((px - cols[0]) * layer.scale), int((py - rows[0]) * layer.scale))
        cv2.circle(out, at, max(1, round(size * layer.scale)), float(0.35 + 0.65 * size), -1, cv2.LINE_AA)
    out = np.clip(layer.blur(out, 0.35) + layer.blur(out, 2.2) * 0.8, 0, 1) * smooth(0.60, 0.34, img.mean(-1))
    return mix(img, rgb("#fff6dc"), out)


def paint_clouds(layer, sky, img):
    """Cotton: the render's puffs, their edges teased out and their light laid
    in three soft colours."""
    mask = (layer.kind == SOFT).astype(F)
    if not mask.any():
        return img
    whole = layer.blur(mask, 0.6)
    lum = layer.colour.mean(-1) * mask
    even = lambda units: layer.blur(lum, units) / np.maximum(layer.blur(mask, units), 0.02)
    t = np.clip(0.55 * even(3.0) + 0.45 * even(9.0), 0, 1)
    body = np.stack([np.interp(t, (0.52, 0.76, 0.96), [rgb(c)[i] for c in sky.cloud]) for i in range(3)], -1).astype(F)
    tease = (layer.cloudy(16, 95, 4) - 0.5) * 1.0 + (layer.cloudy(60, 96, 3) - 0.5) * 0.5
    a = smooth(0.30, 0.86, layer.blur(whole, 7.0) + tease * 0.55)
    return mix(img, body, a * 0.94)


def paint_sea(layer, air, img):
    """A sea of cloud: the render's puffs in the painter's three colours, their
    edges teased out over what stands behind them. Returns it with how much
    of each point it covers."""
    mask = (layer.kind == CLOUDSEA).astype(F)
    if not mask.any():
        return img, mask
    spread = lambda a, units: layer.blur(a * mask, units) / np.maximum(layer.blur(mask, units), 0.02)
    lum = layer.colour.mean(-1)
    t = 0.65 * spread(lum, 0.9) + 0.35 * spread(lum, 6.0)
    body = np.stack([np.interp(t, (0.48, 0.73, 0.90), [rgb(c)[i] for c in air.sea]) for i in range(3)], -1).astype(F)
    if air.hued:
        soft = np.stack([spread(layer.colour[..., i], 6.0) for i in range(3)], -1)
        body = np.clip(body * (soft / np.maximum(soft.mean(-1, keepdims=True), 1e-3)) ** air.hued, 0, 1).astype(F)
    edge = smooth(0.24, 0.72, layer.blur(mask, 1.8) + (layer.cloudy(11, 98, 4) - 0.5) * 0.7)
    behind = layer.depth > spread(np.minimum(layer.depth, 100), 1.8) - 0.1
    cover = np.where(mask > 0, edge, edge * (behind | (layer.alpha < 0.5)))
    # over the open sky it is all cloud, only thinner: there is nothing dark under it
    whole = (mask * (layer.blur(mask, 1.8) > 0.8) > 0) | (layer.kind == 0)
    return mix(img, body, np.maximum(cover, whole)), cover


def covered(layer, sea):
    """How much of each point the layer hides: all of it, but soft where its
    clouds end against the open sky."""
    cloudy = np.isin(layer.kind, (SOFT, CLOUDSEA))
    # the sky's own points a cloud still brushes: they would ring it with dots
    brushed = cv2.dilate(cloudy.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & (layer.kind == 0)
    hard = layer.alpha * ~((layer.kind == SOFT) | brushed)
    open_ = layer.blur(1 - hard, 1.8) > 0.02
    edge = np.maximum(layer.alpha * layer.blur((~(cloudy | brushed)).astype(F), 0.2), sea)
    return np.where(open_, edge, hard)


# ------------------------------------------------------------------- done
def main(work, name):
    layer = Layer(work, name)
    land = importlib.import_module(layer.meta["land"] + ".air")
    which, before = layer.meta["layer"], layer.meta.get("before", False)
    turned = lambda table, key: table.get(key + "-before", table[key]) if before else table[key]
    air, camera, sky = turned(land.AIR, which), land.CAMERAS[which], turned(land.SKY, "sky")
    away = haze(layer, air, camera)
    img, sea = paint_sea(layer, air, light(layer, air))
    img = western_night(layer, air, mix(img, rgb(air.haze), away))
    ink = pen(layer, air.pen) * (1 - np.clip(away * 1.1, 0, 0.8)) * (1 - sea)
    solid = covered(layer, sea)
    if which == "far":
        img = mix(paint_skies(layer, sky), img, solid)
        out = finish(layer, air, bloom(layer, air, img), ink)
    else:
        out = np.dstack([finish(layer, air, bloom(layer, air, img), ink), melted(layer, air, np.maximum(solid, ink))])
    Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(os.path.join(work, name + ".png"))


if __name__ == "__main__":
    main(*sys.argv[1:3])
