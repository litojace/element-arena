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


def paper(seed, lit=False, tall=1.0, shades=("#f2dcae", "#eeb877", "#e39a80"), stood=False, own=0.0):
    """A paper lantern on ribs, its hook at the origin, half its width and its
    middle. `stood`: taken down, on its foot, its cord fallen over it.
    `own`: how much an unlit one's color shows with no light on it."""
    s = Shape("festival-lantern", seed)
    h, r, top = 0.72 * tall, tall * (0.30 + 0.035 * (seed % 3)), -0.16 * tall
    ribs = 7
    prof = []
    for i in range(ribs * 4 + 1):
        u = i / (ribs * 4)
        body = 0.50 + 0.50 * math.sin(math.pi * (0.06 + 0.88 * u)) ** 0.7
        prof.append((r * body * (1 - 0.035 * abs(math.cos(math.pi * ribs * u)) ** 8), top - h + h * u))
    if lit:
        s.use(hue(("#ffcf7a", "#ffb860", "#ffa568")[seed % 3], second="#ffe6a8", glow=0.42, mottle=0.08, worn=0, vary=0))
    else:
        s.use(hue(shades[seed % len(shades)], second="#fff0cc", mottle=0.03, worn=0, vary=0, **({"glow": own} if own else {})))
    s.lathe(prof, 30, close=False)
    s.use(hue("#a03c30", second="#c05840", worn=0.1, vary=0))
    for z in (top - h, top):
        s.lathe([(r * 0.62, z - 0.020), (r * 0.655, z - 0.012), (r * 0.655, z + 0.012), (r * 0.62, z + 0.020)], 24)
    s.use(hue("#8e3a30", worn=0, vary=0))
    fallen = [(0, 0, top), (0.25 * r, -0.1 * r, top + 0.35 * r), (0.8 * r, -0.4 * r, top + 0.12 * r), (1.02 * r, -0.5 * r, top - 0.30 * h)]
    s.tube(fallen if stood else [(0, 0, 0), (0, 0, top)], 0.006, 5)
    return s.mesh(), r, top - h * 0.6


def lantern(at, tall, seed, lit=False):
    """One hung by its hook from `at`, with its light."""
    made, r, middle = paper(seed, lit, tall)
    o = kit.stand(made, at, 1.0, 0.4 * seed, LITTLE if lit else THING)
    if lit:
        o.visible_shadow = False
        glow((at[0], at[1] - r * 0.9, at[2] + middle), 5.0 * (tall / 0.33) ** 2, "#ffb052", r * 0.6)
