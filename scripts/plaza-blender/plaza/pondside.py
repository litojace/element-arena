"""The pond's own things: the dock, lily pads and cattails, and what anglers
have left by the path: a rack of rods, a bucket, a tackle box, the boat."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
import things
from game_view import UP, UNIT, place
from kinds import LITTLE, THING
from plants.lily import lily as pad
from shallows_marsh.plants import reeds as cattails

from . import palette as P
from .boxes import box, drawn
from .turned import turned

DECK = 15                 # px the dock's planks lie over the water (plaza-fishing.ts: its edge and its posts)
EDGE = 6                  # px of board that faces us
ROD_COLORS = ("#3a6fd0", "#d0503a", "#3a9a5a")


def wood(color=P.WOOD, **how):
    return kit.hue(color, **{"second": P.WOOD_DARK, "wood": True, "mottle": 0.08, "bump": 0.2, "worn": 0, "vary": 0, **how})


def spot(x, y, up):
    return tuple(float(v) for v in place(x, y, up))


def dock(key):
    """`dock:<wide>:<deep>`, the deck's top left corner at the anchor."""
    wide, deep = (int(v) for v in key.split(":")[1:])
    s = kit.Shape("dock", 8)
    beam = wood(P.WOOD_DARK, second="#4c3222", bump=0.12)
    for x in (26, wide * 0.62, wide - 8):
        box(s.use(beam), (x - 3.5, x + 3.5), (deep + DECK - 9, deep + DECK - 2), (-4, DECK - 2), 1.2)
    box(s.use(beam), (0.6, wide - 0.6), (deep + DECK - 4, deep + DECK), (DECK - EDGE, DECK - 1.4), 0.8)
    n = 9
    for k in range(n):
        a, b = (wide * (k + d) / n for d in (0, 1))
        short = (0, 1.2, 0.4)[k % 3]
        box(s.use(wood(P.PLANKS[k * 3 % 4])), (a + 0.4, b - 0.4), (DECK + 0.6, deep + DECK + 1.2 - short), (DECK - 3, DECK), 0.8)
        for y in (6, deep - 6):
            s.use(kit.hue("#5b4a40", rough=0.5, worn=0, vary=0)).ball(spot((a + b) / 2, y + DECK, DECK + 0.2), 0.013, (1, 1, 0.5), 2)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lily(key):
    """`lily:<half its width>:<in flower or not>`."""
    _, half, flower = key.split(":")
    return kit.stand(pad(int(half), flower == "true", 0.3), (0, 0, 0), 2 * int(half) / UNIT, int(half) * 0.9, index=THING)


def reeds(key):
    """`reeds:<seed>`: cattails in the shallows."""
    seed = int(key.split(":")[1])
    return kit.stand(cattails(seed), (0, 0, 0), 0.94, 0, index=LITTLE)


def rodrack(_key):
    s = kit.Shape("rodrack", 3)
    for side in (-1, 1):
        for y in (-12, -1):
            s.use(wood(P.WOOD_DARK)).tube([spot(side * 27, y, 0), spot(side * 19, -6.5, 47)], 0.030, 10)
    s.use(wood()).tube([spot(-29, -6.5, 48), spot(29, -6.5, 48)], 0.036, 12)
    for side in (-1, 1):
        s.use(wood("#d2a06a")).ball(spot(side * 29, -6.5, 48), 0.040, (0.6, 1, 1), 2)
    for x, color in zip((-17, 0, 17), ROD_COLORS):
        line = [(x + 9 * t ** 3.2, 2.5 - 8 * min(1, t * 1.8), 1 + 80 * t) for t in np.linspace(0, 1, 16)]
        s.use(kit.hue("#7b4f2b", second="#a8733f", rough=0.4, worn=0, vary=0)).tube([spot(*p) for p in line], [0.018 - 0.012 * k / 15 for k in range(16)], 8)
        s.use(kit.hue("#d9b98c", grain=40, bump=0.2, worn=0, vary=0)).tube([spot(x, 2.4, 2), spot(x, 1.0, 15)], 0.026, 10)
        s.use(kit.hue(color, rough=0.35, worn=0.2, vary=0)).tube([spot(x - 2.6, 4.6, 20), spot(x + 2.6, 4.6, 20)], 0.046, 14)
        s.use(kit.hue("#dfe4ee", rough=0.3, worn=0, vary=0)).tube([spot(x + 2.6, 4.6, 20), spot(x + 5.4, 5.2, 20)], 0.010, 6)
        tip = spot(*line[-1])
        s.use(kit.hue("#eef3f8", worn=0, vary=0)).tube([tip, spot(x + 8.4, -4, 30), spot(x + 3.4, 4, 23)], 0.0045, 4)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def bucket(_key):
    s = kit.Shape("bucket", 3)
    at, rim = (0, -8), lambda r: (r, r * 0.55)
    n = 15
    for k in range(n):   # staves
        a = np.linspace(k, k + 1, 4) / n * math.tau
        ring = lambda r, up: [spot(at[0] + r * math.cos(b), at[1] + r * 0.55 * math.sin(b), up) for b in a]
        s.use(wood(P.PLANKS[k * 3 % 4])).sheet([ring(10.6, 0), ring(13.6, 22), ring(12.2, 22.4), ring(11.6, 17)][::-1], both=True)
    for up, r in ((5, 11.5), (15, 12.9)):
        s.use(kit.hue("#9aa5b8", second="#c8d0dd", rough=0.35, worn=0.2, vary=0))
        turned(s, [(*rim(r), up - 1.6), (*rim(r + 0.7), up - 1.2), (*rim(r + 0.8), up + 1.2), (*rim(r + 0.2), up + 1.6)], at, 40)
    s.use(kit.hue("#4f9cc4", second="#8cc8e0", rough=0.15, mottle=0.1, worn=0, vary=0))
    turned(s, [(*rim(12.2), 19), (0.1, 0.1, 19.2)], at, 32)
    fish = kit.hue("#ff9a4a", second="#ffc27a", mottle=0.1, worn=0, vary=0, glow=0.15)
    s.use(fish).tube([spot(1, -8, 16), spot(1.5, -8, 22), spot(1.6, -8, 26)], [0.046, 0.032, 0.014], 10)
    for side in (-1, 1):
        s.sheet([[spot(1.6, -8 + d, 24), spot(1.6 + side * 3, -8 + d, 26), spot(1.6 + side * 8, -8 + d, 33)] for d in (-0.5, 0.5)] + [[spot(1.6, -7.5, 27), spot(1.6 + side * 3, -7.5, 29.5), spot(1.6 + side * 8, -7.5, 33.3)]], both=True)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def tacklebox(_key):
    s = kit.Shape("tacklebox", 3)
    green, lit = (kit.hue(c, rough=0.35, mottle=0.04, bump=0.02, worn=0.15, vary=0) for c in ("#37a258", "#4fbb6e"))
    box(s.use(green), (-22, 22), (-12, -1), (0, 13), 1.6)
    box(s.use(lit), (-22.6, 22.6), (-12.6, -0.4), (10.6, 13.4), 0.8)
    box(s.use(kit.hue("#eef4ec", worn=0, vary=0)), (-19, 19), (-10.4, -2.2), (12.4, 14.4), 0.5)
    for i, color in enumerate(("#ff5d4a", "#ffd84a", "#5fb3ff", "#ff8fb8")):
        s.use(kit.hue(color, rough=0.25, worn=0, vary=0, glow=0.12)).ball(spot(-13 + i * 8.7, -5.6, 16.0), 0.029, (1, 1, 1), 3)
    box(s.use(green), (-22, 22), (-14.6, -12.4), (12, 22.5), 1.0)   # the lid, open
    box(s.use(kit.hue("#2a7f45", worn=0, vary=0)), (-18, 18), (-12.8, -11.8), (15, 20.5), 0.5)
    box(s.use(kit.hue("#d9dee8", rough=0.3, worn=0, vary=0)), (-4, 4), (-1.6, 0.4), (6.4, 11.4), 0.5)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rowboat(_key):
    """Pulled up on the grass, keel up, an oar against it."""
    s = kit.Shape("rowboat", 4)
    things.hull(s, 1.14, 0.50, 0.34, "#f4ead6", paint="#4684d6", planks=4, at=(0, 0, 0), faded="#d9cdb6", worn=0.1)
    hull = kit.stand(s.mesh(), (0.01, 0.235, 0.345), 1.0, 0, index=THING)
    hull.rotation_euler = (math.pi, 0, 0)
    o = kit.Shape("oar", 4).use(wood("#dcae74"))
    o.tube([spot(33, 1, 2), spot(54, -14, 42)], 0.019, 8)
    o.move(spot(31, 2.5, 4), (-0.35, 0.50, 0)).box((0, 0, 0), (0.085, 0.022, 0.20), 0.008)
    return kit.stand(o.mesh(), (0, 0, 0), index=THING)
