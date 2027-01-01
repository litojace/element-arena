"""Clipped box: hedges and the low edging of the flower beds. A dark heart
under a skin of small leaves, flat where the shears went. Given in the
game's px."""
import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import DOWN, UNIT, UP, place
from kinds import LITTLE
from plants import foliage

from . import palette as P
from .boxes import box
from .ovals import rise

LEAF = foliage.Leaf((0.026, 0.040), 5, 0.045, lean=0.9, slim=0.62, droop=0.10, flat=0.45)
EVERY = 7.5   # px² of skin to a sprig
HEART = 2.0   # px the dark heart lies under the leaves


def skin(name, at, out, tone, seed, greens="green"):
    """Sprigs at these places (px), growing `out` (units), `tone` 0 dark to 1 light."""
    r = np.random.default_rng(seed)
    tips = np.stack(place(*at.T), -1)
    return kit.stand(foliage.mesh(name, *foliage.sprays(r, tips, out, out, tone, LEAF), P.GREENS[greens]), (0, 0, 0), index=LITTLE)


def heart():
    return kit.hue("#2f6b3a", mottle=0.1, bump=0.2, worn=0, vary=0)


def row(name, boxes, seed):
    """Hedges as boxes: (x0, x1, y0, y1, height) each. The sides we look at
    (top, near, left and right) grow leaves."""
    r = np.random.default_rng(seed)
    s = kit.Shape(name + " heart", 2).use(heart())
    at, out, tone = [], [], []
    for x0, x1, y0, y1, tall in boxes:
        h = min(HEART, (x1 - x0) / 3, (y1 - y0) / 3)
        box(s, (x0 + h, x1 - h), (y0 + h, y1 - h), (-3, tall - h), 1.0)
        for area, face in (((x1 - x0) * (y1 - y0), "top"), ((x1 - x0) * tall, "near"), ((y1 - y0) * tall, "left"), ((y1 - y0) * tall, "right")):
            n = max(1, round(area / EVERY))
            u, v, w = r.uniform(x0, x1, n), r.uniform(y0, y1, n), r.uniform(0, tall, n)
            full = np.full(n, 1.0)
            spot = {"top": (u, v, full * tall), "near": (u, full * y1, w), "left": (full * x0, v, w), "right": (full * x1, v, w)}[face]
            at.append(np.stack(spot, -1))
            out.append(np.broadcast_to({"top": (0, -0.1, 1), "near": (0, -1, 0.15), "left": (-1, -0.2, 0.15), "right": (1, -0.2, 0.15)}[face], (n, 3)).astype(float))
            tone.append(r.uniform(0.62, 0.86, n) if face == "top" else 0.30 + 0.40 * w / tall)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    return skin(name, *(np.concatenate(v) for v in (at, out, tone)), seed)


def balls(name, spots, r_px, seed):
    """Round-clipped box at the end of a hedge: (x, y) each, on the ground."""
    r = np.random.default_rng(seed)
    s, n = kit.Shape(name + " heart", 2).use(heart()), 420
    at, out, tone = [], [], []
    for x, y in spots:
        mid = [float(v) for v in place(x, y, r_px * 0.86)]
        s.ball(mid, (r_px - HEART) / UNIT, (1, 1, 1), 3)
        way = foliage.unit(r.normal(0, 1, (n, 3)))
        way[:, 1] = -np.abs(way[:, 1]) * np.where(r.random(n) < 0.8, 1, -1)
        way = way[way[:, 2] > -0.75]
        at.append(np.stack([x + way[:, 0] * r_px, y - way[:, 1] * r_px * DOWN / UNIT, r_px * 0.86 + way[:, 2] * r_px * UP / UNIT], -1))
        out.append(way)
        tone.append(0.48 + 0.38 * way[:, 2] - 0.06 * way[:, 0])
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    return skin(name, *(np.concatenate(v) for v in (at, out, tone)), seed)


def ring(name, cx, cy, rx, ry, wide, tall, seed):
    """A low round edging: `rx`, `ry` its middle line."""
    r = np.random.default_rng(seed)
    grown = lambda by: (rx + by, ry + by * ry / rx)
    s = kit.Shape(name + " heart", 2).use(heart())
    h = wide / 2 - 1.2
    rise(s, (cx, cy), [(*grown(h), -2), (*grown(h), tall - 1.4), (*grown(-h), tall - 1.4), (*grown(-h), -2)], 96)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    n = round(2 * np.pi * rx * (wide + tall) / EVERY)
    a, k = r.uniform(0, 2 * np.pi, n), r.uniform(0, wide + tall, n)
    top = k < wide
    by = np.where(top, k - wide / 2, np.where(np.sin(a) > 0, wide / 2, -wide / 2))
    side = np.where(np.sin(a) > 0, 1, -1)
    up = np.where(top, tall, k - wide)
    at = np.stack([cx + (rx + by) * np.cos(a), cy + (ry + by * ry / rx) * np.sin(a), up], -1)
    out = np.where(top[:, None], (0, -0.1, 1.0), np.stack([np.cos(a) * side, -np.sin(a) * side, np.full(n, 0.15)], -1))
    return skin(name, at, out, np.where(top, r.uniform(0.62, 0.86, n), 0.30 + 0.40 * up / tall), seed)
