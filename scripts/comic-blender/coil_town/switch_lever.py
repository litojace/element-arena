"""The lever that lights the stair, and the yard's, seen close: a steel box with
its arm out of a slot in the front."""
import trailkit  # noqa: F401
from coilworks import palette as P
from kit import Shape, hue


def lever(seed, on=True):
    """Thrown; the bulb on its top `on`, or still dark."""
    s = Shape("lever", seed)
    f = -0.18
    s.use(P.steel(0)).box((0.06, 0, 0.22), (0.46, 0.36, 0.40), 0.018)
    s.use(P.steel(1)).box((0.06, 0, 0.43), (0.50, 0.40, 0.045), 0.012)
    P.hazard(s, -0.15, 0.27, f - 0.016, 0.035, 0.09, 0.10)
    s.use(P.steel(1)).box((0.04, f - 0.006, 0.325), (0.33, 0.024, 0.115), 0.010)
    s.use(P.plain("#1b1d33")).box((0.04, f - 0.017, 0.325), (0.27, 0.008, 0.060), 0.003)
    for x in (-0.135, 0.255):
        for z in (0.165, 0.245):
            s.use(P.steel(1)).ball((x, f - 0.004, z), 0.014, (1, 0.6, 1), 1)
    s.use(P.copper()).tube([(0.055, f - 0.035, 0.325), (-0.20, f - 0.060, 0.80)], [0.030, 0.026], 12)
    s.use(hue("#e2604f", second="#f58c76", rough=0.3, worn=0.1, vary=0)).ball((-0.219, f - 0.060, 0.835), 0.062, n=3)
    s.use(P.iron()).lathe([(0.040, 0.45), (0.040, 0.47), (0.030, 0.478)], 20, (0.21, -0.06, 0))
    s.use(P.lit(P.EAST, 1.2) if on else P.dark_glass()).ball((0.21, -0.06, 0.487), 0.028, n=2)
    return s.mesh()
