"""A sea of cloud round a land: heaps of puffs, bank behind bank, over a
floor of cloud, so no hole opens between them."""
import math

import numpy as np

import kit
from kinds import CLOUDSEA

F = np.float32


def cotton():
    return kit.hue("#fff6ee", rough=1, mottle=0.02, bump=0.0, worn=0, vary=0, glow=0.05)


def heap(seed):
    """Puffs heaped up about two units wide, small ones on big ones."""
    s = kit.Shape("cloud-heap", seed)
    s.use(cotton())
    r = s.rnd
    for i in range(34):
        a, d = r.uniform(0, math.tau), math.sqrt(r.random())
        big = 0.36 * (1 - 0.55 * d) * r.uniform(0.55, 1.15)
        s.ball((0.92 * d * math.cos(a), 0.55 * d * math.sin(a), 0.42 * (1 - d * d) * r.uniform(0.5, 1.05)), big, (1.12, 1.0, 0.88), 3, 0.16)
    return s.mesh()


def spread(x0, x1, near, far, level, seed=700, size=1.0, swell=0.42, every=3.0):
    """The sea from x0 to x1 and from `near` to `far` (away from us), its top
    about `level`, in long banks `swell` high, one `every` so far."""
    r = np.random.default_rng(seed)
    heaps = [heap(seed + i) for i in range(6)]
    y, reach = near, far - near
    while y < far:
        x, here = x0 + float(r.uniform(-1, 0)), size * (1.3 - 0.65 * (y - near) / reach)  # smaller with distance
        while x < x1:
            bank = 0.5 + 0.5 * math.sin(y * math.tau / every + 1.3 * math.sin(x * 0.31 + seed) + 0.8 * math.sin(x * 0.83 + y))
            k = here * float(r.choice((0.6, 0.85, 1.0, 1.3)))
            at = (x, y + float(r.uniform(-0.25, 0.25)), level + 0.30 - 0.75 * k + swell * bank + float(r.uniform(-0.12, 0.12)))
            kit.stand(heaps[int(r.integers(6))], at, k, float(r.uniform(-0.6, 0.6)), CLOUDSEA, bool(r.integers(2)))
            x += here * float(r.uniform(0.7, 1.15))
        y += here * 0.62
    s = kit.Shape("cloud-floor", 1)
    s.use(cotton()).sheet([[(x, y, level - 0.25) for x in (x0 - 1, x1 + 1)] for y in (near - 1.5, far)])
    kit.stand(s.mesh(), (0, 0, 0), index=CLOUDSEA)


def bank(x0, x1, y, top, seed=720, size=0.8, broken=0.3):
    """One bank in front of what it hides the foot of, `broken` here and
    there."""
    r = np.random.default_rng(seed)
    heaps = [heap(seed + i) for i in range(4)]
    x = x0
    while x < x1:
        lower = broken * (0.5 + 0.5 * math.sin(x * 0.9 + 2 * math.sin(x * 0.37)))
        kit.stand(heaps[int(r.integers(4))], (x, y + float(r.uniform(-0.2, 0.2)), top - 0.62 * size - lower), size * float(r.uniform(0.8, 1.15)), float(r.uniform(-0.5, 0.5)), CLOUDSEA, bool(r.integers(2)))
        x += size * float(r.uniform(0.55, 0.9))
