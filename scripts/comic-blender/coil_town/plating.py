"""A wall of the Conductor Ring: riveted steel plates under a capping edge,
and the caged lamps on it. `spans`: from and to, along the wall."""
import trailkit  # noqa: F401
from coilworks import palette as P

PLATE = 0.71


def plates(s, spans, y, z0, z1):
    for a, b in spans:
        n = max(1, round((b - a) / PLATE))
        wide = (b - a) / n
        for i in range(n):
            x = a + (i + 0.5) * wide
            s.use(P.steel(s.rnd.choice((0, 2, 2)))).box((x, y + 2.0, (z0 + z1) / 2 - 0.02), (wide - 0.012, 4.0, z1 - z0 + 0.04), 0.010)
            s.use(P.steel(1))
            for k in range(1, int((z1 - z0) / 0.15)):
                s.ball((x - wide / 2 + 0.055, y - 0.002, z0 + k * 0.15), 0.014, (1, 0.6, 1), 1)


def edge(s, spans, y, top):
    s.use(P.steel(1))
    for a, b in spans:
        s.box(((a + b) / 2, y + 1.9, top), (b - a, 4.0, 0.06), 0.014)
        s.box(((a + b) / 2, y - 0.01, top - 0.13), (b - a, 0.03, 0.03), 0.008)


def lamp(s, x, y, z, lit=False, k=1.0):
    s.use(P.iron()).box((x, y - 0.03 * k, z + 0.05 * k), (0.13 * k, 0.10 * k, 0.05 * k), 0.010)
    s.use(P.lit(P.BULB, 1.15) if lit else P.dark_glass()).ball((x, y - 0.05 * k, z), 0.042 * k, n=2)
    s.use(P.iron())
    for u in (-0.03 * k, 0.03 * k):
        s.tube([(x + u, y - 0.09 * k, z + 0.04 * k), (x + u, y - 0.095 * k, z - 0.01 * k), (x + u, y - 0.06 * k, z - 0.05 * k)], 0.005 * k, 5)
