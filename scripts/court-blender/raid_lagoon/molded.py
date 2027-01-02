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


def turned(name, x, y, profile, seed, rim=None, step=2.0, ribs=0):
    """(px out, px up) turned about a spot. `rim`: how high the drips hang from.
    `ribs`: how many flutes the bucket pressed into it below that."""
    r, up = along(profile, step)
    high = max(h for _, h in profile)
    n = max(40, int(math.tau * r.max() / step))
    t = np.linspace(0, math.tau, n, endpoint=False)
    a, r = np.meshgrid(t * r.max(), r)
    up = np.broadcast_to(up[:, None], a.shape)
    if ribs:
        flute = smooth(0.62, 0.95, np.cos(ribs * t + 0.5 * math.pi * (ribs % 2)))[None] * smooth(0.10, 0.18, up / high) * smooth(rim - 3, rim - 7, up)
    # The noise meets itself round the back, out of sight.
    a = np.abs((a + 0.25 * math.tau * r.max()) % (math.tau * r.max()) - 0.5 * math.tau * r.max())
    patch = rough(a, up + r, 26, seed)
    out = 1.5 * patch + 0.6 * rough(a, up + r, 7, seed + 3)
    colour = tone(up, high, patch)
    if ribs:
        out, colour = out - 2.3 * flute, mix(colour, rgb(P.SCRATCH), 0.50 * flute)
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
    """One battlement: a square block out of a small mold, `turn`ed to its
    wall, its corners and top edge crumbled a little."""
    t = np.linspace(0, math.tau, 72, endpoint=False)
    shape = lambda v: np.sign(v) * np.abs(v) ** 0.24
    size, up = along(((1.05, 0), (1.0, 0.14), (0.99, 0.80), (0.95, 0.94), (0.86, 1.0), (0.0, 1.02)), 0.07)
    lean = 1 + 0.06 * np.sin(seed * 2.1)
    u, v = shape(np.cos(t))[None] * size[:, None] * wide / 2, shape(np.sin(t))[None] * size[:, None] * deep / 2
    over = np.broadcast_to(up[:, None], u.shape)
    crumb = rough(u * 2 + seed * 31, v * 2 + over * 24, 9, seed, 2)
    # A bite out of it here and there, only from its edges.
    chip = smooth(0.25, 0.70, crumb) * smooth(0.55, 0.95, over) * smooth(0.55, 0.85, size)[:, None]
    wear = 1 + 0.035 * crumb - 0.16 * chip
    u, v, rise = u * wear, v * wear, low + (high - low) * lean * (over - 0.16 * chip)
    cx, cy, _ = place(x, y)
    colour = mix(rgb(P.MOLDED), rgb(P.DRIED), smooth(0.55, 0.98, over)) * (1 - 0.10 * chip + 0.03 * crumb)[..., None]
    c, s = math.cos(turn), math.sin(turn)
    return sheet(name, cx + (u * c - v * s) / 100, cy + (u * s + v * c) / 100, rise / UP, colour, around=True)


def bricks(a, up, high, seed):
    """Lines scratched with a stick to look like stones, half worn off: 0 to 1."""
    course = high / 3
    row = np.floor(up / course)
    level = smooth(1.5, 0.5, np.abs(up - np.round(up / course) * course))
    beside = (a + 17 * (row % 2)) % 34
    stands = smooth(1.5, 0.5, np.minimum(beside, 34 - beside))
    left = smooth(-0.35, 0.15, rough(a, up, 60, seed + 8, 2))
    return np.maximum(level, stands) * left * smooth(high * 0.10, high * 0.2, up) * smooth(high * 0.92, high * 0.84, up)


def walk(a, across, half, seed):
    """The top of a wall: a worn path between two scored lines, and a joint
    where one molded length meets the next: 0 to 1."""
    lines = smooth(1.6, 0.5, np.abs(np.abs(across) - (half - 14)))
    ahead = np.abs(a - np.round(a / 86) * 86)
    joint = smooth(1.8, 0.6, ahead) * (np.abs(across) < half - 6)
    return np.maximum(0.7 * lines, joint) * smooth(-0.5, 0.1, rough(a, across, 50, seed + 9, 2))


def bank(name, start, end, wide, high, seed, bricked=False, walked=False, step=2.2):
    """A wall patted up between two spots, its middle line given: a worn top,
    sides that lean in, and a little loose sand at the foot."""
    half = wide / 2
    across, up = along(((half + 5, 0), (half + 1, 2), (half - 1, 0.55 * high), (half - 3, 0.88 * high), (half - 6, high), (6 - half, high), (3 - half, 0.88 * high), (1 - half, 0.55 * high), (-half - 1, 2), (-half - 5, 0)), step)
    (ax, ay, _), (bx, by, _) = place(*start), place(*end)
    long = math.hypot(bx - ax, by - ay)
    way = (bx - ax) / long, (by - ay) / long
    a, across = np.meshgrid(np.linspace(0, long * 100, max(8, int(long * 100 / step))), across)
    up = np.broadcast_to(up[:, None], a.shape)
    patch = rough(a, across + up, 34, seed)
    press = np.zeros_like(a)
    if bricked:
        press = bricks(a, up, high, seed) * (across > half * 0.5)
    if walked:
        press = np.maximum(press, walk(a, across, half, seed) * (up > 0.97 * high))
    swell = 1.3 * patch + 0.5 * rough(a, across + up, 8, seed + 3)
    across = across + np.sign(across) * (swell - 1.8 * press) * smooth(0, 4, up) * smooth(half * 0.4, half * 0.8, np.abs(across))
    rise = up + (0.9 * swell - 1.6 * press) * smooth(0.5 * high, high, up)
    colour = mix(tone(up, high, patch), rgb(P.SCRATCH), 0.60 * press)
    # To the right of the way it runs is the side that `across` counts up to.
    x, y = ax + way[0] * a / 100 + way[1] * across / 100, ay + way[1] * a / 100 - way[0] * across / 100
    return sheet(name, x, y, rise / UP, colour)
