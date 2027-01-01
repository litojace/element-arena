"""Amber crystals: six-sided, pointed, a few leaning out from one root."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np

from game_view import place

from . import palette as P


def amber(lit=False):
    return kit.hue(P.AMBER_LIT if lit else P.AMBER, second=P.AMBER_DEEP, rough=0.22, glow=0.55 if lit else 0.34, mottle=0.06, bump=0.04, worn=0.45, vary=0)


def crystal(s, x, y, up, r, tall, lean=0.0, toward=0.0, turn=0.4, lit=False):
    """One crystal, `r` px thick and `tall` drawn px from its root to its tip."""
    a, b, c = (float(v) for v in place(x, y, up))
    high = float(place(0, 0, tall)[2])
    s.use(amber(lit)).move((a, b, c), (toward, lean, turn))
    k = r / 100
    s.lathe([(k * 0.80, -0.05), (k, high * 0.30), (k * 0.92, high * 0.66), (k * 0.08, high)], 6, smooth=False)
    s.move()


def cluster(s, x, y, up, wide, tall, seed, many=5, apart=6):
    """Crystals from one root: the tallest in the middle, the others leaning
    out, `wide` px across and none higher than `tall`;
    every other one stands `apart` px nearer to us."""
    r = np.random.default_rng(seed)
    for k in range(many):
        off = 0.0 if many == 1 else k / (many - 1) * 2 - 1
        off += float(r.uniform(-0.10, 0.10)) * (abs(off) > 0.1)
        high = tall * (1 - 0.46 * abs(off) - 0.10 * float(r.random()) * (abs(off) > 0.1))
        lean = off * 0.44
        reach = math.sin(abs(lean)) * high * 100 / 131 + 4
        crystal(s, x + off * max(0.0, wide / 2 - reach), y + apart * (k % 2 - 0.5), up, wide * (0.145 + 0.06 * (1 - abs(off))), high * (0.97 if k % 2 else 1), lean, -0.06, float(r.uniform(0, 1)), k % 2 == 0)
