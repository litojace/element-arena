"""Clouds over a far land; paint.py teases out their edges."""
import kit
from camera import FAR, UNIT
from kinds import SOFT


def together(heap):
    """The heap's puffs from its middle out, a stray one drawn in until it
    leans on the last: none floats alone beside its cloud."""
    out = []
    for side in (-1, 1):
        edge = 0.0
        for (x, y, z), r, skin in sorted((p for p in heap if (p[0][0] >= 0) == (side > 0)), key=lambda p: abs(p[0][0])):
            x = side * min(abs(x), edge + r * 0.75)
            edge = max(edge, abs(x) + r * 0.75)
            out.append(((x, y, z), r, skin))
    return out


def cloud(i, x, row, wide, puffs, flat=1.0):
    """A heap of cotton: small puffs at its rim, big ones in its middle, a
    flat foot; `flat` under 1 draws it out into a long bank."""
    s = kit.Shape(f"cloud{i}", i)
    s.use(kit.painted("cloud", "#fff8ee", rough=1, mottle=0.02, bump=0.0, worn=0, vary=0, glow=0.10))
    heap = []
    for _ in range(puffs):
        u = max(-1.0, min(1.0, s.rnd.gauss(0, 0.45)))
        tall = 0.40 * flat * wide * (1 - u * u) ** 0.8
        r = (0.07 + 0.10 * (1 - abs(u))) * (0.35 + 0.65 * flat) * wide * s.rnd.uniform(0.75, 1.15)
        at = (u * wide * 0.5, s.rnd.uniform(-0.2, 0.2) * wide, s.rnd.uniform(0, 1) ** 1.4 * tall * 0.62 + r * 0.45)
        heap.append((at, r, s.rnd.getstate()))
        for _ in range(3):  # what a ball draws for its skin
            s.rnd.random()
    for (x_, y_, z), r, skin in together(heap):
        s.rnd.setstate(skin)
        s.ball((x_, y_, z), r, (1.15, 1, 0.82), 4, 0.22)
    y = 60.0
    kit.stand(s.mesh(), (x, y, (400 - row) / UNIT / FAR.cos - y * FAR.sin / FAR.cos), index=SOFT)
