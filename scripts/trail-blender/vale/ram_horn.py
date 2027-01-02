"""Cragmuff's sign, one shape wherever it hangs: a ram's horn, a curl and a
half drawn in toward its heart (the Coliseum's gate and cloths here, and the
comic's, scripts/comic-blender/arena/ring.py)."""
import math

import numpy as np

THICK = 0.34  # where it grows, to its size


def curl(x, y, z, r, side=1, turns=9.0, start=0.35, n=46):
    """Its path, seen along y, coming toward us as it winds; and how far along
    each point is, 0 to 1. `side`: -1 winds the other way."""
    t = np.linspace(0, 1, n)
    out, a = r * (1 - 0.74 * t), start + turns * t
    return [(x + side * o * math.cos(q), y - 0.20 * float(v), z + o * math.sin(q)) for o, q, v in zip(out, a, t)], t


def horn(s, x, y, z, r, side, ridges=31, n=560):
    """Thick where it grows, drawn in to a point, and ridged all the way, each
    ridge steep toward the root. Seen from far off it takes fewer ridges."""
    path, t = curl(x, y, z, r, side, n=n)
    ridge = (ridges * t ** 0.82) % 1.0
    swell = np.where(ridge < 0.16, ridge / 0.16, 1 - 0.55 * (ridge - 0.16) / 0.84)
    root = np.sqrt(np.clip(t / 0.012, 0.05, 1))
    s.tube(path, (r * THICK * (1 - 0.90 * t ** 0.85) * (0.86 + 0.17 * swell) * root).tolist(), 24)
