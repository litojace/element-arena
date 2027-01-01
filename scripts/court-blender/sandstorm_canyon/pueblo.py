"""Old clay houses on the ledge, stacked against the second cliff: round
corners, beam ends, dark doors, ladders from roof to roof."""
import courtkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue

from . import palette as P

# Where they stand (px across the ledge, and down it), and each house: its
# place in the row (units), how far back, how wide, how deep, how tall, and
# what it stands on.
AT = (392, -46)
HOUSES = ((-0.92, 0.22, 0.74, 0.50, 0.56, 0.0), (-0.16, 0.10, 0.80, 0.62, 0.72, 0.0), (0.66, 0.24, 0.72, 0.48, 0.52, 0.0), (0.16, 0.42, 0.62, 0.42, 0.50, 0.70), (-0.80, 0.44, 0.46, 0.34, 0.40, 0.54))


def _clay(tone=0):
    return hue((P.ADOBE, P.ADOBE_LIT)[tone], second=(P.ADOBE_DARK, P.ADOBE)[tone], mottle=0.10, grain=10, bump=0.3, worn=0.45, vary=0)


def _house(s, x, back, w, d, h, z, tone):
    s.use(_clay(tone)).box((x, back + d / 2, z + h / 2), (w, d, h), 0.05)
    # The roof lies a hand below its walls' tops.
    s.use(hue(P.ADOBE_DARK, worn=0.1, vary=0)).box((x, back + d / 2, z + h - 0.02), (w - 0.13, d - 0.13, 0.055), 0.01)
    s.use(hue(P.WOOD, second=P.WOOD_DARK, worn=0.3, vary=0))
    for k in range(5):
        s.tube([(x + w * (k - 2) * 0.19, back + 0.03, z + h * 0.80), (x + w * (k - 2) * 0.19, back - 0.07, z + h * 0.80)], 0.019, 8)
    dark = hue(P.HOLLOW, worn=0, mottle=0.05, vary=0)
    s.use(dark).box((x - w * 0.16, back, z + 0.17), (0.15, 0.03, 0.34), 0.02)
    s.use(hue(P.WOOD_DARK, worn=0.3, vary=0)).box((x - w * 0.16, back - 0.012, z + 0.355), (0.21, 0.04, 0.035), 0.008)
    s.use(dark).box((x + w * 0.24, back, z + h * 0.52), (0.10, 0.03, 0.10), 0.02)


def _ladder(s, x, y, z, top, lean):
    s.use(hue(P.WOOD, second=P.WOOD_DARK, worn=0.4, vary=0))
    for side in (-0.05, 0.05):
        s.tube([(x + side, y, z), (x + side, y + lean, top + 0.12)], 0.013, 6)
    n = max(3, int((top - z) / 0.095))
    for k in range(1, n + 1):
        u = k / (n + 1)
        s.tube([(x - 0.065, y + lean * u - 0.012, z + (top + 0.12 - z) * u), (x + 0.065, y + lean * u - 0.012, z + (top + 0.12 - z) * u)], 0.009, 6)


def _jar(s, x, y, r):
    s.use(hue("#b45a3a", second="#8f4230", worn=0.3, vary=0)).lathe([(r * 0.5, 0), (r, r * 0.8), (r * 0.95, r * 1.25), (r * 0.5, r * 1.75), (r * 0.62, r * 1.95)], 20, (x, y, 0))


def pueblo():
    s = Shape("pueblo")
    for k, (x, back, w, d, h, z) in enumerate(HOUSES):
        _house(s, x, back, w, d, h, z, k % 2)
    _ladder(s, 0.10, 0.02, 0.0, 0.72, 0.09)
    _ladder(s, -0.62, 0.14, 0.0, 0.56, 0.08)
    # A cloth over a door, for its bit of shade.
    s.use(hue(P.CLOTH[0], worn=0.1, vary=0)).sheet([[(0.36 + 0.36 * u, 0.24 - 0.22 * v, 0.44 - 0.07 * v - 0.03 * (1 - (2 * u - 1) ** 2) * v) for u in (0, 0.25, 0.5, 0.75, 1)] for v in (0, 0.5, 1)])
    s.use(hue(P.WOOD_DARK, vary=0))
    for x in (0.36, 0.72):
        s.tube([(x, 0.02, 0), (x, 0.02, 0.38)], 0.011, 6)
    for x, y, r in ((-0.42, 0.10, 0.055), (-0.34, 0.06, 0.04), (1.12, 0.16, 0.06)):
        _jar(s, x, y, r)
    return s.mesh()


def stand(on):
    kit.stand(pueblo(), on(*AT), 0.78, index=THING)
