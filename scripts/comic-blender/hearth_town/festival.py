"""The Festival of a Hundred Hearths: two poles, the cord between them, its
paper lanterns, cold or lit."""
import math

import trailkit  # noqa: F401
import kit
from kinds import LITTLE, THING
from kit import Shape, hue
from lantern_yard.lamps import glow
from peaks import palette as P

from . import stuff

OUT, UP = 0.13, 0.84  # HOOP, scenery/paint/peaks-props.ts


def pole(x, y, tall):
    s = Shape("festival-pole", round(x * 10))
    s.use(stuff.dressed()[1]).lathe([(0.115, -0.02), (0.105, 0.06), (0.06, 0.10)], 14, (x, y, 0), wobble=0.06)
    s.use(stuff.wood("#a8704a")).tube([(x, y, 0.05), (x, y, tall)], [0.034, 0.026], 12)
    s.use(hue("#b0422e", worn=0.2, vary=0))
    for z in (0.30, 0.62):
        s.tube([(x, y, z * tall - 0.03), (x, y, z * tall + 0.03)], 0.037, 12)
    s.use(hue(P.BRONZE, second="#efc680", rough=0.4, metal=0.45, worn=0.3, vary=0)).ball((x, y, tall + 0.03), 0.048, n=3)
    r, z = OUT * tall, UP * tall
    circle = [(x + r * math.cos(a), y + r * math.sin(a), z) for a in (i * math.tau / 40 for i in range(41))]
    s.use(stuff.wood("#c08a4c")).tube(circle, 0.016, 8)
    s.use(hue("#8a5a3a", worn=0, vary=0))
    for i in range(6):
        a = i * math.tau / 6
        s.tube([(x + r * math.cos(a), y + r * math.sin(a), z), (x, y, tall - 0.02)], 0.006, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def arm(x, y, tall, side):
    """The point of its hoop the cord is tied to."""
    return x + side * OUT * tall, y, UP * tall


def hung(a, b, sag, t):
    """A point `t` along a cord that hangs between two others."""
    return tuple(p + (q - p) * t for p, q in zip(a[:2], b[:2])) + (a[2] + (b[2] - a[2]) * t - 4 * sag * t * (1 - t),)


def cord(a, b, sag):
    s = Shape("festival-cord", round(a[0] * 10)).use(hue("#8e3a30", second="#b8604a", worn=0, vary=0))
    s.tube([hung(a, b, sag, i / 24) for i in range(25)], 0.0075, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lantern(at, tall, seed, lit=False):
    """A paper lantern on ribs, hung by its top from `at`."""
    s = Shape("festival-lantern", seed)
    h, r, top = 0.72 * tall, tall * (0.30 + 0.035 * (seed % 3)), -0.16 * tall
    paper = ("#f2dcae", "#eeb877", "#e39a80")[seed % 3]
    ribs = 7
    prof = []
    for i in range(ribs * 4 + 1):
        u = i / (ribs * 4)
        body = 0.50 + 0.50 * math.sin(math.pi * (0.06 + 0.88 * u)) ** 0.7
        prof.append((r * body * (1 - 0.035 * abs(math.cos(math.pi * ribs * u)) ** 8), top - h + h * u))
    if lit:
        s.use(hue(("#ffcf7a", "#ffb860", "#ffa568")[seed % 3], second="#ffe6a8", glow=0.42, mottle=0.08, worn=0, vary=0))
    else:
        s.use(hue(paper, second="#fbeccb", mottle=0.10, worn=0, vary=0))
    s.lathe(prof, 30, close=False)
    s.use(stuff.wood("#6b4630"))
    for z in (top - h, top):
        s.lathe([(r * 0.60, z - 0.012), (r * 0.62, z), (r * 0.60, z + 0.012)], 24)
    s.use(hue("#8e3a30", worn=0, vary=0)).tube([(0, 0, 0), (0, 0, top)], 0.006, 5)
    o = kit.stand(s.mesh(), at, 1.0, 0.4 * seed, LITTLE if lit else THING)
    if lit:
        o.visible_shadow = False
        glow((at[0], at[1] - r * 0.9, at[2] + top - h * 0.6), 5.0 * (tall / 0.33) ** 2, "#ffb052", r * 0.6)
