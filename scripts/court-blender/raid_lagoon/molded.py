"""Sand out of a bucket or patted by hand: soft skins with no hard edge, damp at
the foot, dried pale on top, with drips under a rim and the marks of fingers.
Places and sizes are the game's px."""
import math

import courtkit  # noqa: F401
import numpy as np
import world_noise as wn
from noise import mix, rgb, smooth
from rock import sheet

from game_view import UP, place

from . import palette as P

F = np.float32


def rough(a, b, wide, seed, octaves=3):
    """Noise on a skin, -1 to 1, about `wide` px from swelling to swelling."""
    return 2 * wn.at(np.asarray(a, F) / F(wide) + seed * F(7.3), np.asarray(b, F) / F(wide), 1.0, 700 + seed % 50, octaves) - 1


def along(points, step):
    """A bent line through `points`, evenly walked."""
    p = np.array(points, float)
    far = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(p, axis=0).T))])
    s = np.linspace(0, far[-1], max(6, int(far[-1] / step)))
    return np.interp(s, far, p[:, 0]), np.interp(s, far, p[:, 1])


def tone(up, high, patch):
    """Damp where it stands on the ground, pale where the sun has dried it."""
    colour = mix(rgb(P.DAMP), rgb(P.MOLDED), smooth(0, 0.45 * high, up + 7 * patch))
    return mix(colour, rgb(P.DRIED), 0.85 * smooth(0.72 * high, high, up + 4 * patch)) * (1 + 0.045 * patch)[..., None]


def turned(name, x, y, profile, seed, rim=None, step=2.2):
    """(px out, px up) turned about a spot. `rim`: how high the drips hang from."""
    r, up = along(profile, step)
    high = max(h for _, h in profile)
    n = max(40, int(math.tau * r.max() / step))
    t = np.linspace(0, math.tau, n, endpoint=False)
    a, r = np.meshgrid(t * r.max(), r)
    up = np.broadcast_to(up[:, None], a.shape)
    # The noise meets itself round the back, out of sight.
    a = np.abs((a + 0.25 * math.tau * r.max()) % (math.tau * r.max()) - 0.5 * math.tau * r.max())
    patch = rough(a, up + r, 26, seed)
    out = 1.5 * patch + 0.6 * rough(a, up + r, 7, seed + 3)
    colour = tone(up, high, patch)
    if rim is not None:
        # Runs of wet sand: where one hangs, and how far down it reaches.
        where = rough(a, np.zeros_like(a), 9, seed + 5, 2)
        reach = rim * (0.35 + 0.35 * rough(a, np.zeros_like(a), 15, seed + 6, 2))
        run = smooth(0.05, 0.40, where) * smooth(rim - reach, rim - reach + 4, up) * smooth(rim + 1, rim - 1, up)
        out = out + 1.9 * run
        colour = colour * (1 + 0.07 * run)[..., None]
    r = r + out * smooth(0, 6, r)
    cx, cy, _ = place(x, y)
    return sheet(name, cx + r / 100 * np.cos(t), cy + r / 100 * np.sin(t), up / UP, colour, around=True)


def tooth(name, x, y, turn, wide, deep, low, high, seed):
    """One battlement: a pat of sand with worn shoulders, `turn`ed to its wall."""
    t = np.linspace(0, math.tau, 44, endpoint=False)
    shape = lambda v: np.sign(v) * np.abs(v) ** 0.55
    size, up = along(((1.06, 0), (1.0, 0.5), (0.93, 0.78), (0.74, 0.95), (0.40, 1.02), (0.0, 1.03)), 0.10)
    lean = 1 + 0.10 * np.sin(seed * 2.1)
    u, v = shape(np.cos(t))[None] * size[:, None] * wide / 2, shape(np.sin(t))[None] * size[:, None] * deep / 2
    wear = 1 + 0.08 * rough(u * 2, v * 2 + up[:, None] * 20, 14, seed, 2)
    u, v, rise = u * wear, v * wear, np.broadcast_to(low + (high - low) * lean * up[:, None], u.shape)
    cx, cy, _ = place(x, y)
    colour = mix(rgb(P.MOLDED), rgb(P.DRIED), smooth(0.35, 0.95, np.broadcast_to(up[:, None], u.shape)))
    c, s = math.cos(turn), math.sin(turn)
    return sheet(name, cx + (u * c - v * s) / 100, cy + (u * s + v * c) / 100, rise / UP, colour, around=True)


def fingers(a, up, high, seed):
    """Four marks side by side, where a hand patted the wall: 0 to 1."""
    marks = np.zeros_like(a)
    r = np.random.default_rng(seed)
    at = float(a.min()) + r.uniform(60, 160)
    while at < a.max() - 40:
        for k in range(4):
            middle = at + 6.4 * k + 0.25 * (up - high / 2)
            marks = np.maximum(marks, smooth(2.5, 0.6, np.abs(a - middle)) * smooth(high * 0.22, high * 0.34, up) * smooth(high * (0.80 - 0.05 * abs(k - 1.5)), high * 0.66, up))
        at += r.uniform(190, 380)
    return marks


def bank(name, start, end, wide, high, seed, patted=True, step=2.6):
    """A wall patted up between two spots, its middle line given: a worn top,
    sides that lean in, and a little loose sand at the foot."""
    half = wide / 2
    across, up = along(((half + 5, 0), (half + 1, 2), (half - 1, 0.55 * high), (half - 3, 0.84 * high), (half - 8, high), (8 - half, high), (3 - half, 0.84 * high), (1 - half, 0.55 * high), (-half - 1, 2), (-half - 5, 0)), step)
    (ax, ay, _), (bx, by, _) = place(*start), place(*end)
    long = math.hypot(bx - ax, by - ay)
    way = (bx - ax) / long, (by - ay) / long
    a, across = np.meshgrid(np.linspace(0, long * 100, max(8, int(long * 100 / step))), across)
    up = np.broadcast_to(up[:, None], a.shape)
    patch = rough(a, across + up, 34, seed)
    press = fingers(a, up, high, seed) * (across > half * 0.5) if patted else np.zeros_like(a)
    swell = 1.3 * patch + 0.5 * rough(a, across + up, 8, seed + 3)
    across = across + np.sign(across) * (swell - 2.4 * press) * smooth(0, 4, up) * smooth(half * 0.4, half * 0.8, np.abs(across))
    rise = up + 0.9 * swell * smooth(0.5 * high, high, up)
    colour = mix(tone(up, high, patch), rgb(P.SCRATCH), 0.55 * press)
    # To the right of the way it runs is the side that `across` counts up to.
    x, y = ax + way[0] * a / 100 + way[1] * across / 100, ay + way[1] * a / 100 - way[0] * across / 100
    return sheet(name, x, y, rise / UP, colour)
