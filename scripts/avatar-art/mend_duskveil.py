"""Duskveil's avatars: the diamond on the collar becomes the crescent moon."""
import numpy as np

from brush import blur, lay, lighten
from mend import SCALE, curve, enlarged, mended, places, rgb, ribbon, shape, toned, without


def moon(picture: np.ndarray, gem, at, size: float, *, squeeze: float, line: float) -> np.ndarray:
    """The gem taken off its collar, and a crescent `size` tall hung at `at`."""
    x, y = places()
    ground = without(picture, shape(gem, soft=0.1))
    place = lambda points: curve(points) * (size * squeeze, size) + at
    outer = place([(0.30, -0.50), (0.02, -0.47), (-0.26, -0.30), (-0.38, 0), (-0.26, 0.30), (0.02, 0.47), (0.34, 0.44)])
    inner = place([(0.34, 0.44), (0.10, 0.28), (0.0, 0.0), (0.08, -0.28), (0.30, -0.50)])
    area = shape(outer, inner, soft=0.2)
    edge = ribbon(np.vstack([outer, inner]), (line, line), 0.3)
    glow = blur(area, size * 0.32 * SCALE)
    new = lay(ground, rgb(8, 6, 24), blur(np.roll(edge, SCALE, 0), 0.9 * SCALE) * 0.6)
    new = lighten(new, rgb(70, 220, 214), glow * 0.45)
    new = lay(new, rgb(14, 18, 46), edge)
    lit = (y - at[1]) / size + (x - at[0]) / size * 0.5
    new = lay(new, toned(lit, [(-0.5, (236, 255, 252)), (-0.2, (150, 242, 236)), (0.1, (62, 198, 206)), (0.5, (24, 128, 156))]), area)
    return new


def mend(painting: np.ndarray, gem, at, size: float, **how) -> np.ndarray:
    new = moon(enlarged(painting), gem, at, size, **how)
    x, y = places()
    where = np.clip((size * 1.05 - np.hypot(x - at[0], y - at[1])) / (size * 0.35), 0, 1)
    return mended(painting, new, where)


def soft(painting: np.ndarray, other) -> np.ndarray:
    return mend(painting, [(135.5, 216), (143, 209.5), (148, 213), (141, 221.5)], (142, 215), 12.5, squeeze=0.86, line=1.0)


def anime(painting: np.ndarray, other) -> np.ndarray:
    return mend(painting, [(121, 219), (129, 211.5), (137.5, 219), (129, 227)], (129.4, 219), 15, squeeze=1, line=1.5)
