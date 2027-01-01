"""The firewood under its own little roof, on a house's right side: it stands
where the game keeps people out beside the wall, so what stops you is there
to see."""
import math

import plazakit  # noqa: F401
import kit

from . import joinery, tiles

# Px right of the door that the game holds solid: 110 round a point 14 px
# right of it (packages/shared/src/plaza.ts), and a house is drawn 1.25 times.
REACH = (110 + 14) / 1.25 / 100
FRONT, BACK = 0.10, 0.62     # from the wall's front, on the ground
EAVE, SLANT = 0.60, 0.50     # how high the roof starts, how steep it is


def woodstore(s, wide, skin):
    left, right = wide / 2 + 0.005, REACH
    _logs(s, left + 0.02, right - 0.045)
    s.use(joinery.paint())
    for x in (left + 0.018, right - 0.018):
        s.box((x, FRONT, EAVE / 2), (0.036, 0.036, EAVE), 0.006)
    s.box(((left + right) / 2, FRONT, EAVE - 0.03), (right - left, 0.030, 0.045), 0.006)
    s.box((right - 0.012, (FRONT + BACK) / 2, EAVE * 0.34), (0.020, BACK - FRONT, 0.040), 0.004)
    x0, x1, y0 = left - 0.01, right + 0.035, FRONT - 0.09
    run = BACK - y0
    long, slant = x1 - x0, math.hypot(1, SLANT)
    s.use(kit.hue("#6f5a4a", worn=0, vary=0)).add(
        [(x0, y0, EAVE - 0.02), (x1, y0, EAVE - 0.02), (x1, BACK, EAVE - 0.02 + run * SLANT), (x0, BACK, EAVE - 0.02 + run * SLANT)], [(0, 1, 2, 3)])
    s.use(joinery.paint()).box(((x0 + x1) / 2, y0 + 0.012, EAVE - 0.022), (long, 0.024, 0.040), 0.006)
    tiles.slope(s, (x0, y0, EAVE), (1, 0, 0), (0, 1 / slant, SLANT / slant), long, run * slant, skin)


def _logs(s, left, right):
    """Split wood, cut ends toward us, one row in the hollows of the next."""
    bark = kit.timber("#8d6a4d", "#5a4231", vary=0)
    cut = [kit.hue(c, second="#c99a62", mottle=0.16, grain=20, bump=0.1, worn=0, vary=0) for c in ("#edcf9e", "#e3bf8a", "#f2d9ae")]
    r, row = 0.040, 0
    z = r + 0.02
    while z < EAVE - 0.12:
        x = left + r + (row % 2) * r
        while x < right - r * 0.6:
            k, out = r * s.rnd.uniform(0.86, 1.02), s.rnd.uniform(-0.02, 0.01)
            s.use(bark).tube([(x, FRONT + 0.03 + out, z), (x, BACK - 0.05, z)], k, 9)
            s.use(cut[s.rnd.randrange(3)]).tube([(x, FRONT + 0.024 + out, z), (x, FRONT + 0.05 + out, z)], k * 0.80, 9)
            x += 2 * r
        z += r * 1.76
        row += 1
