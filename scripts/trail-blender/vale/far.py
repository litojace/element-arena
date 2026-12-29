"""Stonefleece Vale's far land: the great mesas on both sides, their fallen
stone and little woods, a lilac range behind them and the clouds. The sky
itself is paint.py's.
"""
import math

import cv2
import numpy as np

import kit
import model
from camera import FAR, UNIT
from kinds import GROUND, SOFT, THING
from noise import fbm, mix, rgb, smooth, to_linear, wave

from . import palette as P
from .land import butte
from .props import ambers, pine, red_rock

F = np.float32
STEP_X, STEP_Y, SOUTH, NORTH, MARGIN = 0.018, 0.024, -2.4, 22.0, 1.0
PLAIN_END = 7.0  # from here on the land only rises in ranges
BOTTOM = 420     # the picture's last row; the near hills cover it from about 330

# Each mesa: its middle (x, y), half-sizes and height, in Blender units.
MESAS = (
    (2.2, 5.0, 2.7, 1.5, 2.15), (5.9, 4.3, 1.9, 1.2, 1.55), (8.7, 5.2, 0.9, 0.7, 0.95),
    (14.6, 7.0, 0.85, 0.6, 0.90), (16.3, 7.2, 0.30, 0.3, 0.72),
    (22.6, 5.6, 1.2, 0.9, 1.05), (26.2, 5.4, 2.3, 1.4, 1.80), (31.6, 4.6, 2.8, 1.5, 2.25), (35.6, 5.4, 1.5, 1.2, 1.6),
)
# Ranges far behind: how far away, how tall, how thick.
RANGES = ((9.5, 0.50, 0.9), (13.0, 0.85, 1.1), (17.5, 1.20, 1.4))
# Clouds: the middle (x in Blender units, row), how wide, how many puffs.
CLOUDS = ((10.6, 118, 2.9, 26), (13.2, 176, 1.7, 14), (19.4, 92, 3.3, 30), (21.6, 158, 1.5, 12), (29.4, 66, 2.6, 22), (4.2, 58, 2.4, 20))


def land(width):
    xs, ys = np.arange(-MARGIN, width + MARGIN, STEP_X, F), np.arange(SOUTH, NORTH, STEP_Y, F)
    x, y = np.meshgrid(xs, ys)
    n = lambda size, seed, octaves=5: fbm(x.shape, ((NORTH - SOUTH) / size, (xs[-1] - xs[0]) / size), seed, octaves)
    wide, mid, fine = n(3.0, 201), n(0.85, 202), n(0.16, 203, 3)
    z = (wide - 0.5) * 0.5 + (mid - 0.5) * 0.16
    z -= np.clip(y - PLAIN_END, 0, None) * FAR.sin / FAR.cos * 0.96
    rock, skirt = np.zeros_like(x), np.zeros_like(x)
    for mx, my, a, b, h in MESAS:
        d = np.hypot((x - mx) / a, (y - my) / b)
        ribs = np.abs(np.sin(x * 7.3 + mid * 8)) * 0.09 / max(a, 0.6) + np.abs(np.sin(x * 19 + mid * 14)) * 0.022 / max(a, 0.6)
        d = d + ((mid - 0.5) * 0.62 + (fine - 0.5) * 0.10) / max(1, a * 0.75) + ribs
        rock = np.maximum(rock, h * butte(d))
        skirt = np.maximum(skirt, smooth(1.75, 1.15, d))
    # no wall ends in a splinter
    z += cv2.GaussianBlur(rock.astype(F), (0, 0), 1.6)
    for i, (at, tall, thick) in enumerate(RANGES):
        crest = at + 0.6 * wave(xs, 210 + i, 8.0)
        peak = tall * (0.62 + 0.38 * wave(xs, 220 + i, 7.0 - i, 5))
        body = np.exp(-np.abs((y - crest[None]) / thick) ** 1.5)
        z += peak[None] * body * (0.86 + 0.28 * mid)
    gy, gx = np.gradient(z, STEP_Y, STEP_X)
    steep = smooth(0.7, 1.5, np.hypot(gx, gy)) * smooth(0.02, 0.2, rock)
    grass = mix(rgb(P.GRASS), rgb(P.GRASS_LIT), smooth(0.4, 0.65, mid))
    grass = mix(grass, rgb(P.GREEN), smooth(0.50, 0.66, wide) * 0.6)
    grass = mix(grass, rgb("#cf9160"), smooth(0.2, 0.9, skirt + (mid - 0.5)) * 0.8)
    range_rock = mix(rgb("#b77a68"), rgb("#d9a184"), smooth(0.4, 0.6, fine * 0.5 + mid * 0.5))
    colour = mix(grass, range_rock, smooth(PLAIN_END + 0.6, PLAIN_END + 2.0, y))
    h, w = x.shape
    i = np.arange(h * w).reshape(h, w)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    tint = np.concatenate([to_linear(colour), steep[..., None]], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh("far-land", np.stack([x, y, z], -1).reshape(-1, 3), faces, _material(), tint), (0, 0, 0), index=GROUND)

    def height(px, py):
        return float(z[int((py - SOUTH) / STEP_Y), int((px - xs[0]) / STEP_X)])

    return height


def _material():
    m = kit.D.materials.new("far-land")
    n = kit.Nodes(m)
    tint, at = n.add("Attribute", attribute_name="tint"), n.add("NewGeometry").outputs["Position"]
    big = n.add("TexNoise", {"Vector": at, "Scale": 1.3, "Detail": 6}).outputs[0]
    bed = n.strata(n.add("SeparateXYZ", {0: at}).outputs[2], big, 5.5)
    rock = n.blend(kit.linear(P.ROCK), kit.linear(P.ROCK_LIT), n.ramp(bed, 0.42, 0.60, 0, 1))
    # rain has run down the walls: streaks that hang from the ledges
    fall = n.add("Mapping", {"Vector": at, "Scale": (7, 7, 0.55)}).outputs[0]
    streak = n.add("TexNoise", {"Vector": fall, "Scale": 1.0, "Detail": 6}).outputs[0]
    rock = n.blend(rock, kit.linear(P.ROCK_DEEP), n.ramp(streak, 0.54, 0.72, 0, 0.75))
    grit = n.add("TexNoise", {"Vector": at, "Scale": 9, "Detail": 7}).outputs[0]
    col = n.blend(tint.outputs["Color"], rock, tint.outputs["Alpha"])
    col = n.add("HueSaturation", {"Color": col, "Value": n.ramp(grit, 0.3, 0.7, 0.88, 1.12)}).outputs[0]
    ao = n.add("AmbientOcclusion", {"Distance": 0.35}, samples=8).outputs["AO"]
    n.set("Base Color", n.blend(col, kit.linear("#4a2a34"), n.ramp(ao, 0.8, 0.2, 0, 0.6)))
    height = n.math("ADD", n.math("ADD", grit, n.math("MULTIPLY", bed, 1.6)), n.math("MULTIPLY", streak, 1.2))
    n.set("Normal", n.add("Bump", {"Height": height, "Strength": 0.4, "Distance": 0.05}).outputs[0])
    n.set("Roughness", 0.95)
    n.set("Specular IOR Level", 0.1)
    return m


def cloud(i, x, row, wide, puffs):
    """A heap of cotton: small puffs at its rim, big ones in its middle, a
    flat foot."""
    s = kit.Shape(f"cloud{i}", i)
    s.use(kit.painted("cloud", "#fff8ee", rough=1, mottle=0.02, bump=0.0, worn=0, vary=0, glow=0.10))
    for _ in range(puffs):
        u = max(-1.0, min(1.0, s.rnd.gauss(0, 0.45)))
        tall = 0.40 * wide * (1 - u * u) ** 0.8
        r = (0.07 + 0.10 * (1 - abs(u))) * wide * s.rnd.uniform(0.75, 1.15)
        s.ball((u * wide * 0.5, s.rnd.uniform(-0.2, 0.2) * wide, s.rnd.uniform(0, 1) ** 1.4 * tall * 0.62 + r * 0.45), r, (1.15, 1, 0.82), 4, 0.22)
    y = 60.0
    kit.stand(s.mesh(), (x, y, (400 - row) / UNIT / FAR.cos - y * FAR.sin / FAR.cos), index=SOFT)


def furnish(height, width):
    r = np.random.default_rng(230)
    trees = [pine(70 + i) for i in range(3)]
    woods = [(float(r.uniform(0, width)), float(r.uniform(-0.3, 4.2))) for _ in range(26)]
    for _ in range(330):
        wx, wy = woods[r.integers(len(woods))]
        x, y = wx + float(r.normal(0, 0.55)), wy + float(r.normal(0, 0.45))
        near_rock = any(((x - mx) / a) ** 2 + ((y - my) / b) ** 2 < 1.75 for mx, my, a, b, _ in MESAS)
        if not (0 < x < width and -1 < y < 6.5) or near_rock:
            continue
        kit.stand(trees[r.integers(3)], (x, y, height(x, y) - 0.01), float(r.uniform(0.10, 0.17)) * (1.25 - 0.08 * y), float(r.uniform(0, 6)), THING)
    blocks = kit.Shape("fallen", 5)
    blocks.use(red_rock())
    for mx, my, a, b, h in MESAS:
        for _ in range(int(16 * a)):
            t, q = float(r.uniform(math.pi * 1.05, math.pi * 1.95)), float(r.uniform(0.02, 0.07))
            x, y = mx + math.cos(t) * a * r.uniform(1.25, 1.6), my + math.sin(t) * b * r.uniform(1.25, 1.6)
            if 0 < x < width and y > SOUTH and height(x, y) < 0.42:
                blocks.ball((x, y, height(x, y) + q * 0.3), q, (1.2, 1, 0.9), 2, 0.5)
    kit.stand(blocks.mesh(), (0, 0, 0), index=THING)
    for x, y, size in ((1.6, 4.4, 1.25), (6.3, 3.8, 0.7), (30.7, 4.0, 1.2), (32.9, 3.9, 0.7), (26.0, 4.7, 0.8)):
        s = kit.Shape("crown", int(x * 10))
        ambers(s, (0, 0, 0), size, 9)
        kit.stand(s.mesh(), (x, y, height(x, y) - 0.03), 1, index=THING)


def build(layout):
    width = layout["farWidth"] / UNIT
    height = land(width)
    furnish(height, width)
    for i, c in enumerate(CLOUDS):
        cloud(i, *c)
    model.sun()
    model.sky()
    return FAR, (0, layout["farWidth"], 0, BOTTOM)
