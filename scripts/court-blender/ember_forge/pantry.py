"""What stands on the kitchen's shelves: jars of sweets, plates, cups, pots."""
import math
import random

import courtkit  # noqa: F401
from kit import TAU

from game_view import GROUND_Y

from . import palette as P
from .built import Built

LIDS = "#f29ab4", "#f5d27a", "#9fdcc9", "#b9a6f0"


def jar(s, x, y, up, r, high, kind, r_, lid):
    """A glass jar: what is in it, the clear neck over it, a cloth lid."""
    full = high * 0.74
    spots = [(TAU * (i + 0.5 * (j % 2)) / 9, j) for j in range(7) for i in range(9)]
    if kind in ("gums", "beans"):
        tones = P.SPRINKLES if kind == "gums" else ("#7a4b36", "#8c5a40", "#6b3f2e")
        size = r * 0.34
        for t, j in spots:
            h = up + 1.5 + size * 1.25 * j
            if h < up + full - size * 0.6 and math.sin(t) > -0.35:
                s.use(P.glaze(tones[r_.randrange(len(tones))])).orb(x + (r - size * 0.9) * math.cos(t), y + (r - size * 0.9) * math.sin(t) * GROUND_Y, h + size * 0.6, size, (1, 1, 1), 2)
        s.use(P.glaze(tones[0])).round(x, y, [(r * 0.7, up + 1), (r * 0.7, up + full - size)], 20)
    elif kind == "cookies":
        for j in range(int(full / 4.6)):
            s.use(P.plain(("#dfa763", "#c98a4a")[j % 2], mottle=0.14)).round(x + r_.uniform(-0.8, 0.8), y, [(r * 0.84, up + 1.2 + 4.6 * j), (r * 0.90, up + 3.2 + 4.6 * j), (r * 0.82, up + 5.2 + 4.6 * j)], 22)
    else:
        for j in range(int(full / (r * 0.62))):
            for i in range(7):
                t = TAU * (i + 0.5 * (j % 2)) / 7
                s.use(P.cream(("#fbf1e6", "#f9c3d1", "#fbf1e6")[(i + j) % 3])).orb(x + r * 0.58 * math.cos(t), y + r * 0.58 * math.sin(t) * GROUND_Y, up + 1.5 + r * 0.62 * (j + 0.5), r * 0.40, (1, 1, 0.85), 2)
    s.use(P.glaze("#e3f1ee")).round(x, y, [(r, up), (r * 1.02, up + 1.6), (r * 0.9, up + 1.8)], 28)
    s.round(x, y, [(r * 0.80, up + full), (r * 0.95, up + full + 1), (r * 0.93, up + high * 0.88), (r * 0.80, up + high * 0.94)], 28)
    # The light on its glass.
    s.use(P.glaze("#ffffff")).rod([(x - r * 0.72, y + r * 0.72 * GROUND_Y, up + high * 0.2), (x - r * 0.72, y + r * 0.72 * GROUND_Y, up + high * 0.66)], 0.8, 6)
    s.use(P.plain(lid)).round(x, y, [(r * 1.06, up + high * 0.86), (r * 0.98, up + high * 0.90), (r * 1.0, up + high * 1.0), (r * 0.86, up + high * 1.05), (0.1, up + high * 1.06)], 28)
    s.use(P.plain("#fbf4ea")).ring(x, y, up + high * 0.92, r * 1.0, 0.7, 28)


def jars(s, x0, x1, y, up, seed):
    """A shelf full of them, side by side, no two alike."""
    r, x, k = random.Random(seed), x0, seed
    while True:
        wide, high = r.uniform(9.5, 13.5), r.uniform(25, 37)
        if x + 2 * wide > x1:
            return
        jar(s, x + wide, y, up, wide, high, ("gums", "cookies", "puffs", "beans")[k % 4], r, LIDS[k % 4])
        x += 2 * wide + r.uniform(6, 13)
        k += 1


def plates(s, x0, x1, y, up, seed):
    """China on a cupboard's shelf: a plate on its edge, bowls, cups."""
    r = random.Random(seed)
    tones = "#9fdcc9", "#f7b9cb", "#f8dc8f", "#b9d4f3"
    mid, kind = (x0 + x1) / 2, seed % 3
    if kind == 0:
        for k, a in enumerate((mid - 34, mid, mid + 34)):
            tone = tones[(seed + k) % 4]
            # It leans on the back: a disk turned to us.
            s.move()
            pts = lambda q, out: [(a + q * math.cos(t), y - 8 + out, up + q * 0.92 + 2 + q * 0.92 * math.sin(t)) for t in (TAU * i / 32 for i in range(32))]
            s.use(P.china(tone)).loft([pts(19, -1), pts(19, 0.6), pts(15, 0.2)])
            s.use(P.china()).loft([pts(15, 0.2), pts(12.5, 0.6), pts(4, 0.6)])
    elif kind == 1:
        for k, a in enumerate((mid - 32, mid + 4, mid + 36)):
            for j in range(3 if k != 1 else 2):
                s.use(P.china(tones[(seed + j + k) % 4])).round(a, y, [(7, up + 6.5 * j), (14, up + 6.5 * j + 8), (15, up + 6.5 * j + 10), (13, up + 6.5 * j + 9)], 28)
    else:
        for k in range(4):
            cup(s, mid - 39 + 26 * k, y, up, 8.5, 14, tones[(seed + k) % 4])


def cup(s, x, y, up, r, high, tone, way=1):
    s.use(P.china(tone)).round(x, y, [(r * 0.7, up), (r * 0.95, up + high * 0.3), (r, up + high), (r * 0.88, up + high), (r * 0.84, up + high * 0.6)], 26)
    s.rod([(x + way * r * 0.92, y, up + high * 0.82), (x + way * r * 1.55, y, up + high * 0.75), (x + way * r * 1.55, y, up + high * 0.35), (x + way * r * 0.92, y, up + high * 0.25)], 1.1, 7)


def pot(s, x, y, up, r, high, tone, leaves, seed):
    """A clay or glazed pot with something green in it."""
    q = random.Random(seed)
    s.use(P.plain(tone, worn=0.35)).round(x, y, [(r * 0.72, up), (r * 0.95, up + high * 0.78), (r * 1.1, up + high * 0.8), (r * 1.1, up + high), (r * 0.9, up + high)], 30)
    s.use(P.plain("#6a4a3a")).round(x, y, [(r * 0.9, up + high - 2), (0.1, up + high - 1)], 20)
    for k in range(leaves):
        t, out, lift = q.uniform(0, TAU), q.random() ** 0.6, q.uniform(0.2, 1)
        a, b, c = x + r * 1.25 * out * math.cos(t), y + r * 1.25 * out * math.sin(t) * GROUND_Y, up + high + r * (0.25 + 1.5 * lift * (1 - 0.5 * out))
        s.use(P.fruit(("#5fa253", "#79b964", "#4f9048")[k % 3], "#6bab58")).orb(a, b, c, r * q.uniform(0.28, 0.40), (1.15, 1, 0.55), 2)


def shelf(name, x0, x1, seed):
    """An oak board on two brackets, jars on it, cups hanging under it."""
    s, up, out = Built(name, seed), 62, 30
    s.use(P.oak(0)).block(x0, x1, 8, out, up - 6, up, 0.012)
    for x in (x0 + 34, x1 - 34):
        # Broad and long enough to be seen for what it is under the board.
        s.use(P.oak(0)).block(x - 5, x + 5, 8, 14, up - 46, up - 5, 0.02)
        s.block(x - 3.5, x + 3.5, 10, 26, up - 16, up - 5, 0.02)
    jars(s, x0 + 12, x1 - 12, 19, up, seed)
    s.use(P.brass()).rod([(x0 + 60, 20, up - 10), (x1 - 60, 20, up - 10)], 1.0, 8)
    n = round((x1 - x0 - 190) / 54)
    for k in range(n + 1):
        x = x0 + 95 + (x1 - x0 - 190) * k / n
        s.use(P.brass()).rod([(x, 20, up - 10), (x, 21, up - 15), (x + 2.4, 21, up - 16)], 0.8, 6)
        cup(s, x - 8, 21, up - 31, 7.0, 12.5, ("#f7b9cb", "#9fdcc9", "#f8dc8f", "#c9bcf4")[(k + seed) % 4])
    return s.done()
