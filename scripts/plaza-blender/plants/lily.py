"""A water lily's pad, one across, lying on the water at the origin."""
import math

import plazakit  # noqa: F401
import kit


def lily(seed, flower, cheer=0.0, opened=0.0):
    """One pad, its notch and veins, and a flower on some; `cheer`: how much
    of a petal's color shows in the shade too; `opened`: how much flatter the
    petals on our side lie, so that one who looks from low sees its heart."""
    s = kit.Shape("lily", seed)
    r = s.rnd
    notch = r.uniform(3.6, 5.6)
    s.use(kit.hue("#6fae5a", second="#a9cf74", mottle=0.10, grain=9, worn=0, vary=0, tips=("#c4d97f", 0.42, 0.5)))
    spokes = [notch + 0.20 + k * (math.tau - 0.40) / 60 for k in range(61)]
    s.sheet([[(q * math.cos(a), q * math.sin(a), 0.012 + 0.05 * (2 * q) ** 8 + 0.006 * math.cos(a * 12) * q) for a in spokes][::-1] for q in (0.01, 0.15, 0.3, 0.42, 0.48, 0.5)])
    if flower:
        for ring, (count, long, lean, color) in enumerate(((11, 0.22, 0.35, "#f59ab8"), (9, 0.18, 0.75, "#ffc3d5"), (6, 0.12, 1.1, "#ffe3ec"))):
            s.use(kit.hue(color, worn=0, mottle=0.05, vary=0, glow=cheer))
            for k in range(count):
                a = (k + ring * 0.5) * math.tau / count
                lies = max(0.06, lean - opened * max(0.0, -math.sin(a)))
                out, up = math.cos(lies), math.sin(lies)
                at = lambda q, w: (0.05 + (q * out) * math.cos(a) - w * math.sin(a), 0.02 + (q * out) * math.sin(a) + w * math.cos(a), 0.03 + q * up)
                s.sheet([[at(q * long, -w), at(q * long, 0), at(q * long, w)] for q, w in ((0.05, 0.012), (0.35, 0.034), (0.7, 0.030), (1.0, 0.002))], both=True)
        s.use(kit.hue("#ffcf4a", worn=0, vary=0, glow=cheer)).ball((0.05, 0.02, 0.09), 0.035, (1, 1, 0.8), 3)
    return s.mesh()
