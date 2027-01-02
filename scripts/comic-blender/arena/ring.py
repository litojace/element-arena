"""What the raid's ring is made of: the honey stone, the pale seats, the gilt
horns and the teal cloth of Cragmuff's court, read from it (scripts/
court-blender/raid_coliseum), so that the comic's arena is the one fought in."""
import math
import os
import sys

import trailkit  # noqa: F401  (first: it opens the trail kit)
import kit
import numpy as np
from kit import painted

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "court-blender"))  # last: names here win
from raid_coliseum import palette as R  # noqa: E402


def honey(n):
    """A block of the wall; the last two are its older gray ones."""
    if n < 3:
        return painted(f"ring-honey{n}", R.LIME.tones[n], second=R.LIME_DARK, mottle=0.16, grain=15, bump=0.45, worn=0.6)
    return painted(f"ring-old{n}", R.OLD.tones[n - 3], second="#7d7a58", moss=R.MOSS, mossy=0.5, mottle=0.2, grain=16, bump=0.5, worn=0.4)


def tread(n=0):
    return painted(f"ring-tread{n}", R.TREAD.tones[n], second=R.LIME_PLAIN, mottle=0.12, grain=18, bump=0.35, worn=0.55)


def riser():
    return painted("ring-riser", R.RISER.tones[1], second=R.RISER.tones[2], mottle=0.18, grain=16, bump=0.4, worn=0.15)


def joint():
    return painted("ring-joint", R.JOINT, second=R.CRACK, grain=24, bump=0.4, worn=0, mottle=0.2)


def hollow():
    return painted("ring-hollow", R.HOLLOW, mottle=0.12, worn=0, vary=0)


def timber():
    return painted("ring-bars", R.WOOD, second=R.WOOD_DARK, worn=0.5, vary=0)


def gilt():
    return painted("ring-gilt", R.GOLD, second=R.GOLD_DARK, grain=9, worn=0.6, vary=0, rough=0.45, metal=0.15)


def amber():
    return painted("ring-amber", R.AMBER, second=R.AMBER_LIT, worn=0.7, vary=0, rough=0.25, mottle=0.1, glow=0.15)


def any_block(s, old):
    return honey(3 + s.rnd.randrange(3)) if s.rnd.random() < old else honey(s.rnd.randrange(3))


def curl(x, y, z, r, side=1, turns=9.0, start=0.35, n=46):
    """The ram's horn, a curl and a half drawn in toward its heart."""
    t = np.linspace(0, 1, n)
    out, a = r * (1 - 0.74 * t), start + turns * t
    return [(x + side * o * math.cos(q), y - 0.20 * float(v), z + o * math.sin(q)) for o, q, v in zip(out, a, t)], t


def horn(s, x, y, z, r, side):
    """One of the gate's two great horns: thick where it grows, drawn in to a
    point, and ridged all the way, each ridge steep toward the root."""
    path, t = curl(x, y, z, r, side, n=560)
    ridge = (31 * t ** 0.82) % 1.0
    swell = np.where(ridge < 0.16, ridge / 0.16, 1 - 0.55 * (ridge - 0.16) / 0.84)
    root = np.sqrt(np.clip(t / 0.012, 0.05, 1))
    s.use(gilt()).tube(path, (r * 0.34 * (1 - 0.90 * t ** 0.85) * (0.86 + 0.17 * swell) * root).tolist(), 24)


def banner(s, x, y, top, wide, long):
    """Teal cloth from a rod, its foot cut to two points, a horn's curl sewn on."""
    rows = [[(x + u * wide, y - 0.022 * math.sin(u * 9 + v * 3) * (0.3 + v), top - long * (1 - 0.20 * (1 - abs(u) * 2)) * v)
             for u in np.linspace(-0.5, 0.5, 13)] for v in np.linspace(0, 1, 16)]
    line = painted("ring-cloth-line", R.CLOTH_LINE, worn=0, vary=0, mottle=0.08)
    s.use(painted("ring-cloth", R.CLOTH, second=R.CLOTH_DARK, grain=20, worn=0, vary=0, mottle=0.12)).sheet(rows, both=True)
    for a, b in ((0, 2), (10, 12)):
        s.use(line).sheet([[(p[0], p[1] - 0.008, p[2]) for p in row[a:b + 1]] for row in rows])
    coil, _ = curl(x, 0, top - long * 0.42, wide * 0.27, 1, 8.6, 2.4, 24)
    s.tube([(a, y - 0.045, c) for a, _, c in coil], np.linspace(wide * 0.08, wide * 0.036, 24).tolist(), 6)
    s.use(timber()).tube([(x - wide * 0.62, y, top + 0.01), (x + wide * 0.62, y, top + 0.01)], 0.026, 8)


_tufts = {}


def tuft(seed):
    """A tuft of dry grass, thick blades for the pen."""
    if seed not in _tufts:
        s = kit.Shape("tuft", seed)
        for k in range(13):
            a, lean, tall = s.rnd.uniform(0, math.tau), s.rnd.uniform(0.02, 0.10), s.rnd.uniform(0.10, 0.21)
            s.use(kit.painted(f"ring-grass{k % 3}", (R.GRASS, R.GRASS_LIT, R.LEAF[1])[k % 3], worn=0, mottle=0.1))
            s.tube([(0.03 * math.cos(a), 0.03 * math.sin(a), 0), (0.03 * math.cos(a) + lean * 0.4 * math.cos(a), lean * 0.4 * math.sin(a), tall * 0.6), (0.03 * math.cos(a) + lean * 1.3 * math.cos(a), lean * 1.3 * math.sin(a), tall)], [0.011, 0.009, 0.002], 5)
        _tufts[seed] = s.mesh()
    return _tufts[seed]
