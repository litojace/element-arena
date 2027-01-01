"""What the team wears besides the jersey: a cap and sneakers, used in the
open locker and on the hook rail. In drawing units, on a Shape already moved
to where they lie."""
import math

import comickit  # noqa: F401
import numpy as np

from . import palette as P


def cap(s, at, colour, size=1.0, peak=(-1, 0, 0), up=(0, 0, 1)):
    """A cap on `at`: its crown stands along `up`, its peak points along
    `peak` (square to `up`)."""
    out, top = np.array(peak, float), np.array(up, float)
    out, top = out / np.linalg.norm(out), top / np.linalg.norm(top)
    side = np.cross(top, out)
    place = lambda x, y, z: tuple(np.array(at) + size * (x * out + y * side + z * top))
    crown = lambda a, b: place(17 * math.cos(b) * math.cos(a), 15 * math.cos(b) * math.sin(a), 17 * math.sin(b) ** 0.92)
    s.use(P.plain(colour, rough=0.75, worn=0))
    s.sheet([[crown(a, b) for a in np.linspace(0, math.tau, 33)] for b in np.linspace(0, math.pi / 2, 12)])
    s.ball(place(0, 0, 17.3), 2.0 * size, n=2)
    # The peak: a tongue from the crown's edge, a little curved down.
    tongue = []
    for t in np.linspace(0, 1, 8):
        half = 13.5 * math.sqrt(max(0.0, 1 - (0.25 + 0.75 * t) ** 3.2)) + 0.4
        tongue.append([(11 + 17 * t, half * v, 1.6 - 2.2 * t * t - 1.4 * v * v) for v in np.linspace(-1, 1, 9)])
    for drop in (0, 1.6):
        s.sheet([[place(x, y, z - drop) for x, y, z in row] for row in tongue], both=True)
    s.use(P.plain("#7d2a30" if colour == P.HOT else "#b98526", worn=0))  # the seams
    for a in (0, math.pi / 3, -math.pi / 3, math.pi):
        s.tube([crown(a, b) for b in np.linspace(0.12, 1.45, 9)], 0.5 * size, 5)


def sneaker(s, at, colour, size=1.0):
    """From its side, the toe to the left: a white sole and toe cap, the
    upper with its opening, two laces and a stripe."""
    x0, y0, z0 = at
    put = lambda pts: [(x0 + size * x, z0 + size * z) for x, z in pts]
    deep = lambda d: (y0 - size * d, y0 + size * d)
    white = P.plain("#fbf6ea", worn=0)
    s.use(P.plain(colour, rough=0.6, worn=0)).slab(put([(-19, 3), (17, 3), (18.5, 10), (18, 21), (12, 23), (5, 20.5), (-2, 15.5), (-10, 12), (-17, 10.5), (-20, 7)]), *deep(6.5))
    s.use(white).slab(put([(-21, 0), (19, 0), (20, 3), (19, 5), (-20, 5), (-22, 3)]), *deep(7.6))
    s.slab(put([(-21, 4), (-11, 4), (-11.5, 11.4), (-17, 10.8), (-20.5, 7.5)]), *deep(7.0))
    for x, z in ((-7, 13.2), (-2.5, 15.6)):
        s.tube([(x0 + size * x, y0 - size * 7, z0 + size * (z - 3.2)), (x0 + size * (x + 2.2), y0 - size * 5, z0 + size * (z + 1.2)), (x0 + size * (x + 2.4), y0 + size * 4, z0 + size * (z + 1.2))], 0.9 * size, 6)
    s.slab(put([(3, 6), (7, 6), (12, 17), (8.5, 17)]), y0 - size * 7.1, y0 - size * 6)
