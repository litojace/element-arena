"""What makes the roof a concert hall's: a railing of music stands, a tuning
fork for a mast, chimneys like an organ's pipes, and brass horns for its air."""
import math

import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan

FOOT = plan.LEDGE["up"]


def stand(s, x, y, open_=False):
    """One music stand, its desk toward us; `open_`: with two sheets of music on it."""
    high, half = plan.STAND["high"], plan.STAND["wide"] / 2
    s.use(P.iron())
    for a in (0.5, 2.6, 4.7):
        s.rod([(x, y, FOOT + 16), (x + 17 * math.cos(a), y + 11 * math.sin(a), FOOT + 1)], 2.4, 6)
    s.rod([(x, y, FOOT + 10), (x, y, FOOT + high - 14)], 3, 8)
    s.use(P.brass()).ball(at(x, y, FOOT + high - 34), 0.055, n=2)
    # The desk leans back; a lip at its foot holds the music.
    low, top, lean = FOOT + high - 20, FOOT + high + 24, 12
    corners = [(x - half, y + 2, low), (x + half, y + 2, low), (x + half * 0.92, y - lean, top), (x - half * 0.92, y - lean, top)]
    s.use(P.lacquer()).face(corners).face(corners[::-1])
    s.use(P.brass()).rod([*corners, corners[0]], 2.2, 6)
    s.rod([(x - half, y + 6, low + 1), (x + half, y + 6, low + 1)], 2.4, 6)
    if open_:
        for side in (-1, 1):
            a, b = sorted((x + side * 2, x + side * (half - 4)))
            s.use(P.paper()).face([(a, y + 4, low + 4), (b, y + 4, low + 4), (b, y - lean + 3, top - 4), (a, y - lean + 3, top - 4)])


def railing():
    """Stands in a row, a brass rail from post to post."""
    s = Built("railing")
    apart, y = plan.STAND["apart"], plan.RAIL_BACK
    xs = np.linspace(-plan.RAIL_SIDE, 1600 + plan.RAIL_SIDE, round((1600 + 2 * plan.RAIL_SIDE) / apart) + 1)
    for k, x in enumerate(xs):
        stand(s, float(x), y, open_=k % 3 == 1)
    ys = np.linspace(y, 874, plan.STAND["side"] + 1)[1:]
    for side, x in ((-1, -plan.RAIL_SIDE), (1, 1600 + plan.RAIL_SIDE)):
        for k, one in enumerate(ys):
            stand(s, x, float(one), open_=k % 3 == (1 if side < 0 else 0))
        for up in (FOOT + 30, FOOT + 52):
            s.use(P.brass()).rod([(x, y, up), (x, 874, up)], 2.3, 7)
    for up in (FOOT + 30, FOOT + 52):
        s.use(P.brass()).rod([(float(xs[0]), y, up), (float(xs[-1]), y, up)], 2.3, 7)
    s.done()


def fork():
    """The mast: a tuning fork on a stepped plinth, its foot in a brass ball."""
    f = plan.FORK
    x, y, r, apart = f["x"], f["y"], f["thick"], f["apart"]
    s = Built("fork")
    s.use(P.stone())
    for k, half in enumerate((62, 48, 35)):
        s.block(x - half, x + half, y - half * 0.55, y + half * 0.55, FOOT - 2 + 15 * k, FOOT + 13 + 15 * k, 0.03)
    base = FOOT + 43
    s.use(P.brass()).round(x, y, [(25, base), (27, base + 5), (15, base + 11), (13, base + 15)], n=28)
    s.ball(at(x, y, base + 23), 0.15, n=3)
    bend = base + 104
    s.rod([(x, y, base + 30), (x, y, bend - apart * 0.72)], r, 14)
    s.rod([(x + apart * math.cos(t), y, bend + apart * 0.76 * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 21)], r, 14)
    for side in (-1, 1):
        s.rod([(x + side * apart, y, bend), (x + side * apart, y, FOOT + f["high"])], r, 14)
        s.ball(at(x + side * apart, y, FOOT + f["high"]), r / 100, n=3)
    s.done()


def pipes(x, y, highs):
    """Chimneys in a row, tallest in the middle; each has an organ pipe's mouth."""
    s = Built(f"pipes-{x}")
    r, n = 17, len(highs)
    s.use(P.stone()).block(x - n * r * 1.1 - 8, x + n * r * 1.1 + 8, y - 24, y + 24, FOOT - 2, FOOT + 26, 0.04)
    for k, high in enumerate(highs):
        px, up = x + (k - (n - 1) / 2) * 2.15 * r, FOOT + 26
        s.use(P.copper(1)).round(px, y, [(5, up), (r, up + 20), (r, up + high), (r + 2.5, up + high + 2), (r + 2.5, up + high + 7), (r - 3, up + high + 7), (r - 3, up + high - 8)], n=26, close=False)
        s.use(P.dark()).round(px, y, [(r - 3, up + high - 2), (1, up + high - 2)], n=20)
        # The mouth, and the lip over it.
        s.face([(px - 8, y + r * 0.65 + 1, up + 24), (px + 8, y + r * 0.65 + 1, up + 24), (px + 7, y + r * 0.65 + 1, up + 35), (px - 7, y + r * 0.65 + 1, up + 35)])
        s.use(P.brass()).face([(px - 7, y + r * 0.65 + 1.4, up + 35), (px + 7, y + r * 0.65 + 1.4, up + 35), (px, y + r * 0.65 + 1.4, up + 54)])
    s.done()


def horn(k, x, y, way, size):
    """A horn like a gramophone's: up from the ledge, over, and open toward us and the floor."""
    s = Built(f"horn-{k}")
    s.use(P.stone()).round(x, y, [(33 * size, FOOT - 2), (33 * size, FOOT + 10), (26 * size, FOOT + 16)], n=28)
    # Up and back in a bow, then out: the bell opens up toward us, a little toward the floor.
    bow = lambda t: (x + way * 34 * size * t ** 3, y + size * (64 * t ** 3 - 78 * t * (1 - t)), FOOT + 14 + size * (112 * t - 8 * t ** 3))
    line = [np.array(bow(t)) for t in np.linspace(0, 1, 26)]
    wide = [size * (7 + 7 * t + 42 * max(0, (t - 0.45) / 0.55) ** 2.6) for t in np.linspace(0, 1, 26)]
    spots = [np.array(at(*p)) for p in line]
    inner, outer = [], []
    for i, (p, r) in enumerate(zip(spots, wide)):
        go = spots[min(i + 1, 25)] - spots[max(i - 1, 0)]
        go /= np.linalg.norm(go)
        side = np.cross(go, (0.0, 1.0, 0.0))
        side /= np.linalg.norm(side)
        over = np.cross(side, go)
        # Two skins, a little apart, so that neither shows through the other.
        for skin, px in ((inner, r), (outer, r + 2.5)):
            skin.append([tuple(p + px / 100 * (math.cos(a) * side + math.sin(a) * over)) for a in np.linspace(0, 2 * math.pi, 29)])
    s.use(P.brass()).sheet(outer).sheet([ring[::-1] for ring in inner])
    s.tube(outer[-1], 0.03 * size, 7)
    s.use(P.dark()).add(inner[16][:-1], [tuple(range(28))])
    s.done()


def skylight(k, x, y, r):
    """A low round window in the ledge: ribs of copper over lit glass."""
    s = Built(f"skylight-{k}")
    s.use(P.copper()).round(x, y, [(r + 9, FOOT - 1), (r + 9, FOOT + 11), (r, FOOT + 13)], n=44)
    dome = lambda t, a: (x + r * math.cos(t) * math.cos(a), y + 0.65 * r * math.cos(t) * math.sin(a), FOOT + 12 + 30 * math.sin(t))
    s.use(P.glass()).round(x, y, [(r * math.cos(t), FOOT + 12 + 30 * math.sin(t)) for t in np.linspace(0, math.pi / 2, 10)], n=44)
    s.use(P.copper(1))
    for a in np.arange(8) * math.pi / 4:
        s.rod([dome(t, a) for t in np.linspace(0, math.pi / 2, 10)], 2.4, 6)
    s.ball(at(x, y, FOOT + 46), 0.07, n=3)
    s.done()


def build():
    railing()
    fork()
    for one in plan.PIPES:
        pipes(*one)
    for k, one in enumerate(plan.HORNS):
        horn(k, *one)
    for k, one in enumerate(plan.SKYLIGHTS):
        skylight(k, *one)
