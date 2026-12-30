"""Clouds over a far land; paint.py teases out their edges."""
import kit
from camera import FAR, UNIT
from kinds import SOFT


def cloud(i, x, row, wide, puffs, flat=1.0):
    """A heap of cotton: small puffs at its rim, big ones in its middle, a
    flat foot; `flat` under 1 draws it out into a long bank."""
    s = kit.Shape(f"cloud{i}", i)
    s.use(kit.painted("cloud", "#fff8ee", rough=1, mottle=0.02, bump=0.0, worn=0, vary=0, glow=0.10))
    for _ in range(puffs):
        u = max(-1.0, min(1.0, s.rnd.gauss(0, 0.45)))
        tall = 0.40 * flat * wide * (1 - u * u) ** 0.8
        r = (0.07 + 0.10 * (1 - abs(u))) * (0.35 + 0.65 * flat) * wide * s.rnd.uniform(0.75, 1.15)
        s.ball((u * wide * 0.5, s.rnd.uniform(-0.2, 0.2) * wide, s.rnd.uniform(0, 1) ** 1.4 * tall * 0.62 + r * 0.45), r, (1.15, 1, 0.82), 4, 0.22)
    y = 60.0
    kit.stand(s.mesh(), (x, y, (400 - row) / UNIT / FAR.cos - y * FAR.sin / FAR.cos), index=SOFT)
