"""The Orb Ball pitch: mown turf in two greens, its halves leaning a little to
their team's color, inside a flush curb; canvas strips pegged along its sides.
The chalk on it is painted afterwards (marks.py), the strips' words and the
goals are live (plaza-pitch-art.ts)."""
import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import place
from kinds import LITTLE
from noise import rgb, smooth

from . import palette as P

F = np.float32
ROOM = (28, 24)     # px of turf round the lines: across, down
ROUND = 16          # its corners
CURB = 6            # how wide the curb round it is
STRIPES = 12        # mown up and down the pitch
LIES = 4.2          # px: how high a strip lies, over the blades
MOUTH = 64          # px: how far the grass is worn round a goal's mouth


def gap(x, y, pitch, grown=0.0):
    """Px outside the turf's rounded box; below 0 on it."""
    half = (pitch["x1"] - pitch["x0"]) / 2 + ROOM[0], (pitch["y1"] - pitch["y0"]) / 2 + ROOM[1]
    u = np.abs(x - (pitch["x0"] + pitch["x1"]) / 2) - half[0] + ROUND
    v = np.abs(y - (pitch["y0"] + pitch["y1"]) / 2) - half[1] + ROUND
    return np.hypot(np.maximum(u, 0), np.maximum(v, 0)) + np.minimum(np.maximum(u, v), 0) - ROUND - grown


def blend(a, b, much):
    """`a` toward `b`, `much` of it at each place (a picture's or a list's)."""
    much = np.asarray(much, F)[..., None]
    return a * (1 - much) + b * much


def turf(x, y, pitch):
    """The color of the grass at these places."""
    x0, x1, y0, y1 = (pitch[k] for k in ("x0", "x1", "y0", "y1"))
    stripe = np.floor((x - x0) / (x1 - x0) * STRIPES).astype(int) % 2
    c = np.where(stripe[..., None] == 0, rgb(P.PITCH_DARK), rgb(P.PITCH_LIT))
    c = c * (1 + 0.025 * (np.floor((y - y0) / (y1 - y0) * 10).astype(int) % 2))[..., None]
    c = blend(c, np.where((x < (x0 + x1) / 2)[..., None], rgb(P.TEAM_LEFT), rgb(P.TEAM_RIGHT)), np.where(x < (x0 + x1) / 2, 0.07, 0.045))
    for goal in (x0 + 24, x1 - 24):
        worn = smooth(MOUTH, 6, np.hypot(x - goal, y - (pitch["gy0"] + pitch["gy1"]) / 2))
        c = blend(c, rgb(P.WORN), worn * 0.34)
    outside = (x < x0) | (x > x1) | (y < y0) | (y > y1)
    return np.where(outside[..., None], rgb(P.PITCH_ROUND), c)


def box_ring(pitch, out, n=12):
    """The turf's outline, `out` px past it."""
    cx, cy = (pitch["x0"] + pitch["x1"]) / 2, (pitch["y0"] + pitch["y1"]) / 2
    half = (pitch["x1"] - pitch["x0"]) / 2 + ROOM[0] - ROUND, (pitch["y1"] - pitch["y0"]) / 2 + ROOM[1] - ROUND
    points = []
    for k, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        a = (k + np.linspace(0, 1, n)) * np.pi / 2
        points.append(np.stack([cx + sx * half[0] + (ROUND + out) * np.cos(a), cy + sy * half[1] + (ROUND + out) * np.sin(a)], -1))
    ring = np.concatenate(points)
    return np.concatenate([ring, ring[:1]])


def curb(s, pitch):
    """Pale concrete, level with the grass: nobody trips over it."""
    rows = [(CURB, 1.2), (CURB - 0.8, 3.0), (0.8, 3.0), (0, 1.2)]
    s.use(kit.hue(P.CONCRETE, mottle=0.03, grain=20, bump=0.08, worn=0, vary=0))
    s.sheet([list(zip(*place(*box_ring(pitch, out).T, np.full(4 * 12 + 1, up)))) for out, up in rows])


def strips(s, ads):
    """Canvas strips lying on the turf, a hem round each, a peg at each corner."""
    for ad in ads:
        x0, x1, y = ad["x"], ad["x"] + ad["w"], ad["y"] + LIES   # seen where the live words are written
        flat = lambda color, by, up: s.use(kit.hue(color, mottle=0.05, grain=30, bump=0.06, worn=0, vary=0)).add(
            list(zip(*place(np.array([x0 + by, x1 - by, x1 - by, x0 + by], F), np.array([y + 8 - by, y + 8 - by, y - 8 + by, y - 8 + by], F), np.full(4, LIES + up)))), [(0, 1, 2, 3)])
        flat(P.between(ad["bg"], "#000000", 0.28), 0, 0.0)
        flat(ad["bg"], 1.3, 0.2)
        s.use(kit.hue("#e9e4d6", rough=0.4, mottle=0.03, bump=0, worn=0, vary=0))
        for px in (x0 + 3.4, x1 - 3.4):
            for py in (y - 4.9, y + 4.9):
                s.ball([float(v) for v in place(px, py, LIES + 0.3)], 0.011, (1, 1.5, 0.7), 1)


def lay(layout):
    s = kit.Shape("pitch", 13)
    curb(s, layout["pitch"])
    strips(s, layout["ads"])
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
