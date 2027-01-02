"""The Switchyard's great transformer: a ribbed tank between its cooling
pipes, the bushings out at its sides, its flat lid clear to sit on."""
import trailkit  # noqa: F401
from coilworks import palette as P
from kit import Shape, hue

LID = 1.0                                   # the lid's width; the pipes reach past it
SIDE = 0.665                                # where a bushing stands, from the middle


def green(dark=False):
    return hue("#4a7c76" if dark else "#5f9a8e", second="#83b8a8", rough=0.42, metal=0.15, mottle=0.2, worn=0.45, vary=0)


def bushing(s, x, y, z, k):
    s.use(hue("#c8703f", second="#e39a62", rough=0.25, mottle=0.1, worn=0.2, vary=0))
    rings = [p for j in range(4) for p in ((0.052, j * 0.044), (0.052, j * 0.044 + 0.016), (0.026, j * 0.044 + 0.030))]
    s.lathe([(0.028 * k, z)] + [(r * k, z + 0.012 + up * k) for r, up in rings] + [(0.001, z + 0.012 + 0.180 * k)], 20, (x, y, 0))
    s.use(P.copper()).ball((x, y, z + 0.012 + 0.190 * k), 0.018 * k, n=2)
    return x, y, z + 0.012 + 0.190 * k


def tank(tall, seed=9):
    """`tall`: its lid's height, where the lid is one wide. Gives the mesh and
    where its two bushings end."""
    s = Shape("great-transformer", seed)
    lid = tall - 0.045
    s.use(P.steel(2)).box((0, 0, 0.018), (LID * 1.02, 0.46, 0.036), 0.008)
    s.use(green()).box((0, 0, 0.03 + lid / 2), (0.92, 0.36, lid - 0.02), 0.014)
    for i in range(21):
        x = (i - 10) * 0.042
        if abs(x) > 0.12:
            s.box((x, -0.200, 0.10 + (lid - 0.20) / 2 + 0.025), (0.017, 0.055, lid - 0.20), 0.005)
    s.use(P.steel(1)).box((0, -0.01, tall - 0.022), (LID, 0.46, 0.045), 0.012)
    s.use(P.iron())
    for x in (-0.44, 0.44):
        s.ball((x, -0.245, tall - 0.022), 0.010, (1, 0.6, 1), 2)
    P.hazard(s, -0.46, 0.46, -0.232, 0.036, 0.055, 0.075)
    middle = 0.12 + (lid - 0.18) * 0.5
    s.use(P.plain("#f4c443")).slab([(-0.088, middle - 0.075), (0.088, middle - 0.075), (0.0, middle + 0.080)], -0.236, -0.18)
    s.use(P.plain("#2c2a3e")).slab([(0.013, middle + 0.058), (-0.026, middle - 0.010), (-0.002, middle - 0.010), (-0.012, middle - 0.062), (0.028, middle + 0.006), (0.004, middle + 0.006)], -0.243, -0.23)
    ends = []
    for side in (-1, 1):
        s.use(green(dark=True))
        for k in range(4):
            x = side * (0.50 + k * 0.050)
            s.tube([(x, 0, 0.05), (x, 0, lid - 0.02)], 0.019, 12)
        for z in (0.075, lid - 0.04):
            s.use(P.steel(0)).box((side * 0.565, 0, z), (0.24, 0.075, 0.034), 0.008)
        ends.append(bushing(s, side * SIDE, 0, lid - 0.024, 1.15))
    return s.mesh(), ends
