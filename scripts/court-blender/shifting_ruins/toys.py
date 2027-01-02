"""The toys that stand about the room: on the shelf and on the boards. Each
stands on `up`, its middle at x, y (px); each is drawn into the Toy given."""
import math

import numpy as np

from game_view import place

from . import palette as P


def books(t, x0, y, up, tones, seed=1, deep=14):
    """A row of them standing, their backs to us, the last one leaning."""
    r, x = np.random.default_rng(seed), x0
    for k, n in enumerate(tones):
        wide, tall = float(r.uniform(7, 11)), float(r.uniform(36, 48))
        t.use(P.paint(n)).box(x, x + wide, y - deep, y, up, up + tall, 0.012)
        for h in (0.16, 0.8):
            t.use(P.coat(P.CREAM)).box(x - 0.1, x + wide + 0.1, y - 1, y + 0.5, up + tall * h, up + tall * h + 1.8, 0.002)
        x += wide + 0.8
    return x


def stack(t, x, y, up, tones, wide=52, deep=16):
    """Books lying on one another; how high they reach."""
    for k, n in enumerate(tones):
        w, off, tall = wide - 4 * k, (-1) ** k * 1.5, 7.0
        t.use(P.coat(P.CREAM)).box(x + off - w / 2 + 2, x + off + w / 2 - 1, y - deep + 1, y - 1, up + 1, up + tall - 1, 0.004)
        t.use(P.paint(n)).box(x + off - w / 2, x + off + w / 2, y - deep, y, up, up + 1.5, 0.006).box(x + off - w / 2, x + off + w / 2, y - deep, y, up + tall - 1.5, up + tall, 0.006)
        t.box(x + off - w / 2, x + off - w / 2 + 3, y - deep, y, up, up + tall, 0.01)
        up += tall
    return up


def rings(t, x, y, up, r=17):
    """Rings on a peg, each smaller than the one under it."""
    t.use(P.maple()).turned([(r * 1.05, 0), (r * 1.1, 1.6), (r * 1.0, 4)], x, y, up)
    at = up + 4
    for k, n in enumerate((P.CORAL, P.PEACH, P.BUTTER, P.MINT, P.SKY, P.LILAC)):
        q, tall = r * (1 - 0.115 * k), 6.4
        t.use(P.paint(n)).turned([(q * 0.9, 0), (q, tall * 0.3), (q, tall * 0.7), (q * 0.88, tall)], x, y, at)
        at += tall
    t.use(P.maple(P.MAPLE_LIT)).ball(x, y, at + 2.5, r * 0.27)


def drum(t, x, y, up, r=21, tall=30):
    t.use(P.paint(P.CORAL)).turned([(r, 0), (r, tall)], x, y, up, 36)
    for h in (0, tall - 3.5):
        t.use(P.brass()).turned([(r + 0.8, 0), (r + 1.5, 1), (r + 1.5, 3.2), (r + 0.4, 4)], x, y, up + h, 36)
    t.use(P.coat("#fbf3df")).turned([(r - 0.4, 0), (r - 1.4, 0.8)], x, y, up + tall + 0.2, 36)
    cord, n = [], 14
    for k in range(n + 1):
        a = -math.pi * 0.06 + k * math.pi * 1.12 / n
        cord.append((x - (r + 0.8) * math.cos(a), y + (r + 0.8) * 0.65 * math.sin(a), up + (5 if k % 2 else tall - 4)))
    t.use(P.coat("#fbf3df")).rod(cord, 0.8, 6)


def bricks(t, x, y, up, tones=(P.CORAL, P.SKY, P.BUTTER), wide=28):
    """Two studded bricks and one across them."""
    def brick(a, n, lift):
        t.use(P.paint(n)).box(a - wide / 2, a + wide / 2, y - 15, y, lift, lift + 14, 0.012)
        for dx in (-0.25, 0.25):
            for dy in (-11, -4):
                t.turned([(3.6, 0), (3.6, 2.4), (3.0, 2.9)], a + dx * wide, y + dy, lift + 14, 16)
    brick(x - wide / 2 - 0.5, tones[0], up)
    brick(x + wide / 2 + 0.5, tones[1], up)
    brick(x, tones[2], up + 14)


def crate(t, x, y, up, wide=46):
    """A slatted crate heaped with balls."""
    a, b, tall = x - wide / 2, x + wide / 2, 22
    for k, (dx, dy, lift, n) in enumerate(((-14, -9, 24, P.MINT), (0, -10, 25, P.LILAC), (14, -9, 24, P.PEACH), (-7, -6, 27, P.BUTTER), (8, -6, 27, P.SKY))):
        t.use(P.paint(n)).ball(x + dx, y + dy, up + lift, 8)
    for k in range(3):
        u = up + k * tall / 3
        t.use(P.maple()).box(a, b, y - 2, y, u + 0.5, u + tall / 3 - 0.5, 0.01).box(a, b, y - 17, y - 15, u + 0.5, u + tall / 3 - 0.5, 0.01)
    for e in (a + 1, b - 5):
        t.use(P.maple(P.MAPLE_LIT)).box(e, e + 4, y - 17, y + 0.8, up, up + tall, 0.01)


def xylophone(t, x, y, up, wide=56):
    """Leaning a little toward us on its frame: bars shorter to the right."""
    tones = (P.CORAL, P.PEACH, P.BUTTER, P.MINT, P.SKY, P.LILAC)
    t.use(P.maple()).box(x - wide / 2, x + wide / 2, y - 12, y - 9, up, up + 7, 0.01).box(x - wide / 2, x + wide / 2, y - 3, y, up, up + 4, 0.01)
    step = (wide - 4) / len(tones)
    for k, n in enumerate(tones):
        a, half = x - wide / 2 + 2 + k * step, 9 - k * 0.8
        t.use(P.paint(n)).box(a + 0.6, a + step - 0.6, y - 7 - half, y - 7 + half, up + 6, up + 9, 0.01)


def rocket(t, x, y, up, r=9):
    t.use(P.coat("#f6eedf")).turned([(r * 0.72, 4), (r, 12), (r, 26), (r * 0.78, 34)], x, y, up)
    t.use(P.paint(P.CORAL)).turned([(r * 0.8, 33.6), (r * 0.5, 41), (0.4, 47)], x, y, up)
    t.use(P.brass()).disc(x, y + r * 0.68, up + 25, r * 0.5, 2)
    t.use(P.paint(P.SKY)).disc(x, y + r * 0.72, up + 25, r * 0.36, 2)
    for s in (-1, 1):
        (ax, ay, az), (_, by, _) = t.at(x, y + 2, up), t.at(x, y - 2, up)
        ring = [(ax + s * u / 100, az + v / 76) for u, v in ((r * 0.6, 4), (r * 1.7, 0), (r * 1.6, 8), (r * 0.95, 17))]
        t.use(P.paint(P.CORAL))
        t.s.slab(ring if s > 0 else ring[::-1], ay, by)


def robot(t, x, y, up, k=1.0):
    """A tin one: two feet, a box, two arms at its sides, a head with a lamp."""
    b = lambda a0, a1, d0, d1, u0, u1, r=0.02: t.box(x + a0 * k, x + a1 * k, y + d0 * k, y + d1 * k, up + u0 * k, up + u1 * k, r)
    for s in (-1, 1):
        t.use(P.coat(P.WHEEL))
        b(*sorted((s * 3, s * 12)), -6, 6, 0, 6)
        t.use(P.coat("#9fb0c4"))
        b(*sorted((s * 5, s * 10)), -3, 2, 5, 13, 0.01)
        t.use(P.coat("#9fb0c4")).rod([(x + s * 15 * k, y, up + 33 * k), (x + s * 20 * k, y + 2 * k, up + 24 * k), (x + s * 19 * k, y + 6 * k, up + 16 * k)], 2.6 * k, 10)
        t.use(P.paint(P.CORAL)).ball(x + s * 19 * k, y + 6 * k, up + 15 * k, 4 * k)
    t.use(P.paint(P.SKY))
    b(-14, 14, -7, 4, 12, 37, 0.03)
    t.use(P.coat(P.CREAM))
    b(-9, 9, 3, 4.8, 18, 31, 0.008)
    for j, n in enumerate((P.CORAL, P.BUTTER, P.MINT)):
        t.use(P.paint(n)).disc(x + (j - 1) * 5.5 * k, y + 5.4 * k, up + 24.5 * k, 2.1 * k, 1.2, 14)
    t.use(P.coat("#b7c5d6"))
    b(-10, 10, -6, 3.5, 38, 53, 0.03)
    for s in (-1, 1):
        t.use(P.coat("#fff0c0", glow=0.2)).disc(x + s * 4.4 * k, y + 4.2 * k, up + 47 * k, 3.0 * k, 1.4, 18)
        t.use(P.coat("#3b2a26", worn=0)).disc(x + s * 4.4 * k, y + 4.8 * k, up + 47 * k, 1.2 * k, 1.2, 12)
    t.use(P.brass()).rod([(x, y - k, up + 53 * k), (x, y - k, up + 59 * k)], 1.1 * k, 8)
    t.use(P.paint(P.CORAL)).ball(x, y - k, up + 60 * k, 2.8 * k)


def car(t, x, y, up, n=P.CORAL, k=1.0):
    """A wooden car seen from its side."""
    b = lambda a0, a1, d0, d1, u0, u1, r: t.box(x + a0 * k, x + a1 * k, y + d0 * k, y + d1 * k, up + u0 * k, up + u1 * k, r)
    t.use(P.paint(n))
    b(-27, 27, -18, 0, 5, 17, 0.05)
    b(-15, 13, -16, -2, 16, 29, 0.05)
    t.use(P.coat("#cfe6ee"))
    b(-12, -2, -3, -1.2, 18.5, 26, 0.01)
    b(0.5, 10, -3, -1.2, 18.5, 26, 0.01)
    for a in (-16, 16):
        t.use(P.coat(P.WHEEL)).disc(x + a * k, y + 1.6 * k, up + 6 * k, 8 * k, 4)
        t.use(P.maple(P.MAPLE_LIT)).disc(x + a * k, y + 2.2 * k, up + 6 * k, 4 * k, 3)
    t.use(P.coat("#fff2cc")).ball(x + 27 * k, y - 4 * k, up + 12 * k, 2.6 * k)


def beach_ball(t, x, y, r):
    """Six panels round an axis that leans, and a cap where they meet."""
    lean = np.array([0.45, -0.55, 0.70])
    lean /= np.linalg.norm(lean)
    side = np.cross(lean, (0, 0, 1.0))
    side /= np.linalg.norm(side)
    up2 = np.cross(lean, side)
    mid = np.array(t.at(x, y, r * 0.76))
    point = lambda a, h: tuple(mid + r / 100 * (math.cos(h) * (math.cos(a) * side + math.sin(a) * up2) + math.sin(h) * lean))
    tones = P.coat("#fbf3df"), P.paint(P.CORAL), P.coat("#fbf3df"), P.paint(P.SKY), P.coat("#fbf3df"), P.paint(P.BUTTER)
    for k, tone in enumerate(tones):
        t.use(tone)
        t.s.sheet([[point((k + u) * math.pi / 3, h) for u in np.linspace(0, 1, 7)] for h in np.linspace(-1.5, 1.5, 19)])
    t.use(P.coat("#fbf3df")).s.ball(tuple(mid + lean * r / 100 * 0.93), r / 100 * 0.17, (1, 1, 1), 2)


def crayon(t, x, y, turn, n, long=54, r=4.6):
    """Lying on the floor: a paper sleeve, a bare end and its point."""
    c, s = math.cos(turn), math.sin(turn) * 0.65
    at = lambda d: (x + c * d, y + s * d, r * 0.76)
    t.use(P.paint(n)).rod([at(0), at(long)], r, 14)
    t.use(P.paint(n, True)).rod([at(5), at(long - 8)], r + 0.35, 14)
    for d in (9, long - 13):
        t.use(P.coat(P.CREAM)).rod([at(d), at(d + 2)], r + 0.6, 14)
    t.use(P.paint(n)).rod([at(long - 0.5), at(long + 7)], [r * 0.8, r * 0.3], 14)


def marbles(t, x, y, spots):
    for dx, dy, r, n in spots:
        t.use(P.coat(P.PAINT[n][0], rough=0.12, worn=0)).ball(x + dx, y + dy, r * 0.76, r)
