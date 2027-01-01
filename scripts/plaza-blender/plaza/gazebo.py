"""The park's gazebo: eight white posts on a stone step, a railing, a tiled
roof in two rises with a lantern on it. One unit across."""
import math

import plazakit  # noqa: F401
import kit

from . import palette as P

SIDES = 8
CORNERS = [(math.cos((i + 0.5) * math.tau / SIDES), math.sin((i + 0.5) * math.tau / SIDES)) for i in range(SIDES)]
OPEN = 5  # the side one walks in by: the one that looks at the water


def ring(q, z):
    return [(q * c, q * s, z) for c, s in CORNERS] + [(q * CORNERS[0][0], q * CORNERS[0][1], z)]


def roof(s, rows, tiles):
    """Eight slopes, each course of tiles a little over the one below it."""
    for (q0, z0), (q1, z1) in zip(rows, rows[1:]):
        n = 5
        for i in range(n):
            a, b = i / n, (i + 1) / n
            s.use(tiles[(i + round(q0 * 9)) % len(tiles)])
            at = lambda t, up=0.0: (q0 + (q1 - q0) * t, z0 + (z1 - z0) * t + up)
            s.sheet([ring(*at(a, 0.010)), ring(*at(b, 0.0))], smooth=False)
            s.sheet([ring(*at(a, 0.0)), ring(*at(a, 0.010))], smooth=False)


def gazebo_mesh():
    s = kit.Shape("gazebo", 3)
    white = kit.hue("#fbf4e6", second="#e6d9c2", mottle=0.06, bump=0.05, worn=0.1, vary=0)
    s.use(kit.hue(P.MARBLE[0], second=P.MARBLE[1], mottle=0.1, bump=0.2, worn=0.3, vary=0))
    for q, z0, z1 in ((0.56, -0.05, 0.04), (0.50, 0.04, 0.085)):
        s.sheet([ring(q, z0), ring(q, z1), ring(q * 0.97, z1 + 0.006), ring(0.001, z1 + 0.006)], smooth=False)
    s.use(white)
    for c, d in CORNERS:
        s.tube([(0.43 * c, 0.43 * d, z) for z in (0.09, 0.13, 0.14, 0.58, 0.60, 0.64)], [0.028, 0.028, 0.017, 0.015, 0.026, 0.026], 10)
    for z, thick in ((0.625, 0.022), (0.56, 0.009)):
        s.tube(ring(0.43, z), thick, 6)
    for i in range(SIDES):
        if i == OPEN:
            continue
        a, b = CORNERS[i], CORNERS[(i + 1) % SIDES]
        spot = lambda t, z: (0.43 * (a[0] + (b[0] - a[0]) * t), 0.43 * (a[1] + (b[1] - a[1]) * t), z)
        for z in (0.15, 0.27):
            s.tube([spot(0, z), spot(1, z)], 0.010, 6)
        for k in range(1, 7):
            s.tube([spot(k / 7, 0.15), spot(k / 7, 0.27)], 0.006, 5)
    tiles = [kit.hue(c, second="#c65f4a", mottle=0.08, bump=0.1, worn=0.1, vary=0) for c in ("#ee8a6c", "#f29a7a", "#e67f62")]
    roof(s, [(0.58, 0.60), (0.36, 0.78), (0.17, 0.90)], tiles)
    s.use(white).sheet([ring(0.13, 0.88), ring(0.13, 0.96)], smooth=False)
    roof(s, [(0.18, 0.95), (0.09, 1.02), (0.004, 1.11)], tiles)
    s.use(kit.hue("#ffd86a", worn=0, vary=0)).ball((0, 0, 1.13), 0.022, (1, 1, 1.3), 3)
    return s.mesh()
