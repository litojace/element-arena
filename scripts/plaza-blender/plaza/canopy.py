"""Striped cloth stretched over a ring, a scalloped valance round its rim:
the café's parasol, the park's bandstand."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np

from .boxes import spot


def cloth(color, glow=0.14):
    return kit.hue(color, rough=0.85, mottle=0.04, grain=60, bump=0.04, worn=0, vary=0, glow=glow)


def canopy(s, y, r, low, top, colors, gores, scallop, sag=0.05):
    """Over (0, `y`): its rim an oval `r` (across, deep) px at `low` px up, its
    tip at `top`, each of `gores` one of `colors` and sagging a little
    between its ribs; the valance hangs `scallop` px."""
    stuffs = [cloth(c) for c in colors]
    for g in range(gores):
        t = np.linspace(0, 1, 9)
        turn = (g + t) / gores * math.tau
        dip = np.sin(t * math.pi)
        s.use(stuffs[g % len(stuffs)])
        rows = []
        for q in (1.0, 0.8, 0.6, 0.4, 0.2, 0.02):
            k = q * (1 - sag * dip * q)
            up = top - (top - low) * (q ** 1.12) - dip * sag * 14 * q * (1 - q) * 2
            rows.append([spot(r[0] * b * math.cos(a), y + r[1] * b * math.sin(a), float(u)) for a, b, u in zip(turn, k, up)])
        s.sheet(rows)
        k = 1 - sag * dip
        hang = [[spot(r[0] * b * math.cos(a), y + r[1] * b * math.sin(a), low - drop * (0.25 + 0.75 * d ** 0.6)) for a, b, d in zip(turn, k, dip)] for drop in (scallop, 0)]
        s.sheet(hang, both=True)
