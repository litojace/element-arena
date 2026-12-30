"""Pearlwater Shallows' far picture: the open sea to the horizon, rocky
islets with their palms, a lighthouse on one, two sails and the clouds."""
import math

import numpy as np

import kit
import model
import water
from camera import FAR, UNIT
from clouds import cloud
from kinds import THING
from kit import Shape, hue
from noise import fbm, mix, rgb, smooth
from waterside import palm

from . import palette as P
from .light import SKYLIGHT, SUN
from .props import sea_rock

F = np.float32
BOTTOM = 420
HORIZON = 306
SOUTH = -2.2
# Islets: across (Blender units), how far off, half their width, how tall.
ISLETS = ((2.1, 3.6, 1.15, 0.62), (4.3, 4.6, 0.42, 0.30), (9.4, 4.2, 0.75, 0.46), (13.2, 2.9, 1.35, 0.70), (15.4, 4.5, 0.40, 0.26),
          (20.3, 4.0, 0.95, 0.55), (24.6, 3.3, 0.55, 0.36), (27.9, 3.9, 1.30, 0.72), (33.4, 4.4, 0.85, 0.50))
LIGHTHOUSE = 6           # which of them carries it
SAILS = ((6.9, 4.9, 1.0), (18.0, 5.1, 0.85), (30.9, 4.7, 1.05))
CLOUDS = ((5.4, 170, 3.2, 26), (8.0, 214, 1.8, 14), (14.2, 120, 3.0, 26), (17.0, 206, 2.0, 16), (22.8, 156, 3.4, 30), (25.4, 222, 1.6, 12), (31.6, 110, 2.8, 24), (34.2, 200, 2.1, 16))


def sea(width):
    end = FAR.y_at(HORIZON)
    xs, ys = np.arange(-0.5, width + 0.5, 0.03, F), np.arange(SOUTH, end, 0.03, F)
    x, y = np.meshgrid(xs, ys)
    bank = fbm(x.shape, (6, width / 2.6), 301, 5)
    away = smooth(SOUTH, end, y)
    col = water.depths(np.clip(0.05 + 0.32 * away + (bank - 0.5) * 0.45, 0, 1), P.SEA)
    col = mix(col, rgb(P.DEEP), smooth(0.55, 0.95, away) * 0.55)
    crest = fbm(x.shape, (30, width / 0.9), 302, 3)
    foam = smooth(0.66, 0.74, crest) * 0.55
    spots = [(cx, cy, a * 1.04, a * 0.62) for cx, cy, a, _ in ISLETS]
    foam = np.maximum(foam, water.froth(xs, ys, spots, 0.06))
    water.pour(xs, ys, 0.0, col, foam, nets=(2.0, 3.0))


def islet(i, x, y, half, tall):
    """A stack of weathered rock with green on its back and a little sand."""
    s = Shape("islet", i)
    s.use(hue(P.SAND_DRY, second=P.SAND, worn=0)).ball((0.1 * half, -0.2 * half, 0.0), 1, (half * 0.98, half * 0.55, 0.07), 3, 0.15)
    s.use(sea_rock())
    for u, w, h in ((0, 0.62, 1.0), (-0.45, 0.42, 0.62), (0.44, 0.46, 0.74), (0.78, 0.2, 0.3), (-0.8, 0.22, 0.34)):
        s.ball((u * half, s.rnd.uniform(-0.1, 0.15) * half, 0.0), 1, (w * half, w * half * 0.7, h * tall), 4, 0.42)
    greens = [hue(c, worn=0, mottle=0.2, grain=30) for c in ("#6f9f52", "#88b25c", "#588a4a")]
    for _ in range(int(26 * half)):
        u = s.rnd.uniform(-0.6, 0.6)
        s.use(greens[s.rnd.randrange(3)]).ball((u * half, s.rnd.uniform(-0.12, 0.12) * half, tall * (0.92 - 0.75 * abs(u)) * s.rnd.uniform(0.75, 1.0)), s.rnd.uniform(0.05, 0.10), (1.2, 1, 0.75), 2, 0.25)
    kit.stand(s.mesh(), (x, y, -0.02), index=THING)


def palms(i, x, y, half, tall):
    r = np.random.default_rng(310 + i)
    kinds = [palm(60 + k) for k in range(3)]
    for _ in range(2 + int(half * 2.2)):
        u = float(r.choice((-1, 1)) * r.uniform(0.62, 0.92))
        kit.stand(kinds[int(r.integers(3))], (x + u * half, y - half * 0.3, 0.02), float(r.uniform(0.26, 0.40)), float(r.uniform(-0.6, 0.6)) + math.pi * float(r.integers(2)), THING)


def lighthouse(x, y, z):
    s = Shape("lighthouse")
    white, red = hue("#fbf3e2", worn=0.2), hue(P.CORAL, worn=0.2)
    r = lambda u: 0.095 - 0.035 * u
    for i in range(5):
        s.use((white, red)[i % 2]).lathe([(r(i / 5), i * 0.12), (r((i + 1) / 5), (i + 1) * 0.12)], 20, close=False)
    s.use(hue("#6a4a3a")).lathe([(0.06, 0.60), (0.088, 0.605), (0.088, 0.625), (0.05, 0.63)], 20)
    s.use(hue("#ffe9a6", glow=0.8, worn=0)).lathe([(0.045, 0.63), (0.045, 0.70)], 14)
    s.use(red).lathe([(0.066, 0.70), (0.035, 0.75), (0.004, 0.79)], 16)
    kit.stand(s.mesh(), (x, y, z), index=THING)


def sail(i, x, y, size):
    s = Shape("sail", i)
    s.use(hue("#a3714a")).slab([(-0.17, 0.05), (-0.11, -0.01), (0.12, -0.01), (0.19, 0.06)], -0.04, 0.04)
    s.tube([(0, 0, 0.04), (0, 0, 0.44)], 0.008, 6)
    cream = hue("#fff4dc", mottle=0.06, worn=0)
    for pts, c in ((((0.015, 0.09), (0.17, 0.10), (0.015, 0.42)), cream), (((-0.015, 0.10), (-0.13, 0.11), (-0.015, 0.36)), hue((P.CORAL, P.OCHRE, P.TEAL)[i % 3], worn=0))):
        s.use(c).slab(list(pts), -0.006, 0.006)
    kit.stand(s.mesh(), (x, y, 0.0), size, 0.15 * (-1) ** i, THING)


def build(layout):
    width = layout["farWidth"] / UNIT
    sea(width)
    for i, (x, y, half, tall) in enumerate(ISLETS):
        islet(i, x, y, half, tall)
        if i == LIGHTHOUSE:
            lighthouse(x, y, tall * 0.88)
        else:
            palms(i, x, y, half, tall)
    for i, spot in enumerate(SAILS):
        sail(i, *spot)
    for i, c in enumerate(CLOUDS):
        cloud(i, *c)
    model.sun(**SUN)
    model.sky(*SKYLIGHT)
    return FAR, (0, layout["farWidth"], 0, BOTTOM)
