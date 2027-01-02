"""What the concert hall's people and the rain left on the ledge: coiled cable,
two umbrellas of the Storm Twins' own kind, a violin in its case, buckets and
quiet puddles. All of it stands outside the floor."""
import math

import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan

FOOT = plan.LEDGE["up"]


def cable(k, x, y, wide):
    """A heavy cable in a loose coil, its end off to one side with a plug on it."""
    s = Built(f"cable-{k}")
    turns = 4.3
    line = []
    for t in np.linspace(0, 1, 110):
        a = 2 * math.pi * turns * t + k
        r = wide * (1 - 0.13 * math.sin(3 * a + k) * 0.3 - 0.16 * (t * turns % 1))
        line.append((x + r * math.cos(a), y + 0.65 * r * math.sin(a), FOOT + 4 + 4.2 * turns * t))
    out = line[-1]
    line += [(out[0] + 10 * n, out[1] + 7 * n, FOOT + 4 + max(0, 17 - 7 * n)) for n in (1, 2, 3, 4)]
    s.use(P.lacquer()).tube([at(*p) for p in line], 0.042, 8)
    end = line[-1]
    s.use(P.brass()).rod([end, (end[0] + 11, end[1] + 6, end[2])], 5.5, 10)
    s.done()


def umbrella(k, x, y, wide, way, color):
    """Open, on its side: it rests on its hem and its crook. Eight panels on
    gold wires, a gold pole, a wooden crook."""
    s = Built(f"umbrella-{k}")
    R, high, long = wide / 100, 0.60 * wide / 100, 1.62 * wide / 100
    rest = math.atan2(0.9 * R, long - high)
    # Its crown looks toward us and to one side; `ax` runs up its pole.
    level = np.array([way * 0.62, -0.78, 0.0])
    ax = math.cos(rest) * level + math.sin(rest) * np.array([0, 0, 1.0])
    e1 = np.cross(ax, (0, 0, 1.0))
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(e1, ax)
    hem = np.array(at(x, y, FOOT + 2)) + np.array([0, 0, R * math.cos(rest)])
    spot = lambda up, r, a: tuple(hem + ax * up + r * (math.cos(a) * e1 + math.sin(a) * e2))
    around = np.linspace(0, 2 * math.pi, 65)

    def skin(grow):
        rings = []
        for t in np.linspace(0, 1, 12):
            out = math.sin(t * math.pi / 2)
            # Between two wires the cloth sags in and its hem lifts.
            rings.append([spot(high * math.cos(t * math.pi / 2) + 0.16 * R * t ** 3 * abs(math.sin(4 * a)) + grow, out * R * (1 - 0.07 * t * abs(math.sin(4 * a))) + grow, a) for a in around])
        return rings

    s.use(P.cloth(color)).sheet(skin(0.012))
    s.use(P.cloth(color, 1)).sheet([ring[::-1] for ring in skin(-0.012)])
    s.use(P.brass())
    for n in range(8):
        a = n * math.pi / 4
        s.tube([spot(high * math.cos(t) + 0.018, R * math.sin(t) + 0.018, a) for t in np.linspace(0.05, math.pi / 2, 12)], 0.013, 6)
        s.ball(spot(0.01, R + 0.02, a), 0.032, n=2)
    s.tube([spot(high, 0, 0), spot(high + 0.13, 0, 0)], 0.022, 8)
    s.ball(spot(high + 0.14, 0, 0), 0.034, n=2)
    s.tube([spot(high, 0, 0), spot(high - long, 0, 0)], 0.022, 8)
    hook = 0.13
    s.use(P.wood()).tube([spot(high - long + 0.16, 0, 0), spot(high - long, 0, 0), *(spot(high - long - hook * math.sin(t), hook - hook * math.cos(t), 0.4) for t in np.linspace(0.3, math.pi, 9))], 0.040, 9)
    s.done()


def outline(half):
    """A violin's body, as wide as `half` at its bouts: (across, along), 0 to 1 long."""
    along = np.linspace(0, 1, 40)
    wide = half * np.sqrt(np.clip(1 - (2 * along - 1) ** 8, 0, 1)) * (0.80 + 0.20 * np.cos(4 * math.pi * (along - 0.02)) - 0.14 * along)
    return [(w, v) for w, v in zip(wide, along)] + [(-w, v) for w, v in zip(wide[::-1], along[::-1])]


def violin(x, y):
    """A case lies open, its lid leaned back; the violin lies in it on red cloth."""
    s = Built("violin")
    half, deep = 62, 19
    s.use(P.lacquer()).block(x - half, x + half, y - deep, y + deep, FOOT, FOOT + 15, 0.05)
    s.use(P.velvet()).block(x - half + 5, x + half - 5, y - deep + 4, y + deep - 4, FOOT + 14, FOOT + 16, 0.01)
    # The lid, seen from inside.
    lid = lambda u, v, out=0.0: (x + u, y - deep - 3 - 12 * v - out, FOOT + 15 + 44 * v)
    s.use(P.lacquer()).solid([lid(-half, 0), lid(half, 0), lid(half - 3, 1), lid(-half + 3, 1)], [lid(-half, 0, 6), lid(half, 0, 6), lid(half - 3, 1, 6), lid(-half + 3, 1, 6)])
    s.use(P.velvet()).face([(a, b + 1, c) for a, b, c in (lid(-half + 6, 0.10), lid(half - 6, 0.10), lid(half - 9, 0.90), lid(-half + 9, 0.90))])
    s.use(P.brass())
    for u in (-half * 0.5, half * 0.5):
        s.block(x + u - 5, x + u + 5, y + deep - 1, y + deep + 2, FOOT + 8, FOOT + 15, 0.01)
    # The body lies along the case, its neck to the right.
    body = outline(13.5)
    place = lambda w, v: (x - half + 11 + 62 * v, y + w)
    flat = [place(w, v) for w, v in body]
    s.use(P.wood()).add([at(a, b, up) for up in (FOOT + 16, FOOT + 24) for a, b in flat],
                        [tuple(range(len(flat), 2 * len(flat))), *((n, (n + 1) % len(flat), len(flat) + (n + 1) % len(flat), len(flat) + n) for n in range(len(flat)))])
    top = FOOT + 24.6
    s.use(P.dark()).block(x - 8, x + 42, y - 3, y + 3, top, top + 3, 0.01)
    s.block(x - 44, x - 28, y - 3.5, y + 3.5, top, top + 2, 0.01)
    for side in (-1, 1):
        s.rod([(x - 26, y + side * 7, top + 0.4), (x - 10, y + side * 6, top + 0.4)], 1.1, 5)
    s.use(P.paper()).block(x - 20, x - 17, y - 5, y + 5, top, top + 5, 0.01)
    s.use(P.wood()).ball(at(x + 46, y, top), 0.055, n=3)
    s.done()


def bucket(k, x, y, size):
    """A tin bucket, half full of rain."""
    s = Built(f"bucket-{k}")
    r, high = 19 * size, 38 * size
    s.use(P.tin()).round(x, y, [(r * 0.74, FOOT), (r, FOOT + high), (r + 1.8, FOOT + high + 1), (r + 1.8, FOOT + high + 3), (r - 2, FOOT + high + 3), (r * 0.86, FOOT + high * 0.62)], n=34, close=False)
    for t in (0.34, 0.7):
        s.ring(x, y, FOOT + high * t, r * (0.74 + 0.26 * t) + 0.5, 1.2)
    s.use(P.water()).round(x, y, [(r * 0.94, FOOT + high * 0.80), (0.5, FOOT + high * 0.80)], n=30)
    s.use(P.iron()).rod([(x + (r + 3) * math.cos(t), y + 7 * math.sin(t) + 3, FOOT + high - 1 - 15 * size * math.sin(t)) for t in np.linspace(0, math.pi, 15)], 1.5, 6)
    s.done()


def puddles():
    """Thin sheets of water in the ledge's hollows, with the sky in them."""
    s = Built("puddles")
    s.use(P.water())
    for k, (x, y, wide, deep) in enumerate(plan.PUDDLES):
        edge = [1 + 0.13 * math.sin(2 * t + k) + 0.09 * math.sin(3 * t + 2.1 * k) + 0.04 * math.sin(7 * t + k) for t in np.linspace(0, 2 * math.pi, 49)[:-1]]
        s.face([(x + wide * e * math.cos(t), y - deep * e * math.sin(t), FOOT + 0.7) for e, t in zip(edge, np.linspace(0, 2 * math.pi, 49))])
    s.done()


def build():
    for k, one in enumerate(plan.CABLES):
        cable(k, *one)
    for k, one in enumerate(plan.UMBRELLAS):
        umbrella(k, *one)
    violin(*plan.VIOLIN)
    for k, one in enumerate(plan.BUCKETS):
        bucket(k, *one)
    puddles()
