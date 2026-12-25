"""Cragmuff's avatars: cream wool for the gray stone, and a white forelock."""
import numpy as np

from brush import blur, lay
from mend import BIG, SCALE, curve, difference, enlarged, mended, ramp, rgb, ribbon, shape, toned

WOOL = [(0.1, (52, 28, 22)), (0.2, (104, 72, 54)), (0.32, (150, 112, 80)), (0.46, (206, 174, 132)), (0.6, (238, 216, 180)), (0.76, (252, 240, 216)), (0.95, (255, 253, 246))]
# The forelock, as on the 2.0 body: plump locks fanning out from one crown.
# Each is its root from the crown, its way (degrees from straight down, right is
# more), its length, its width and the side its tip curls away from; back ones first.
LOCKS = [
    ((0, 2), 172, 25, 18, -1), ((-2, 1), -122, 28, 18, -1), ((2, 1), 118, 29, 18, 1), ((-2, -2), -68, 33, 19, -1),
    ((2, -2), 70, 35, 19, 1), ((-3, -5), -31, 40, 20, -1), ((3, -5), 34, 41, 20, 1), ((0, -9), 3, 46, 20, -1),
]


def forelock(picture: np.ndarray, crown, size: float, *, ink=None, line: float = 0) -> np.ndarray:
    """White locks from one crown, each over the last, their tips curling."""
    deep = np.arange(BIG[0])[:, None] / SCALE * np.ones(BIG)
    for root, way, long, wide, turn in LOCKS:
        root = np.array(crown, float) + np.array(root, float) * size
        ahead = np.array([np.sin(np.radians(way)), np.cos(np.radians(way))]) * long * size
        across = np.array([ahead[1], -ahead[0]]) / (long * size) * wide * size * turn
        tip = root + ahead - across * 0.42
        back = curve([root + across * 0.2, root + ahead * 0.35 + across * 0.52, root + ahead * 0.74 + across * 0.44, root + ahead * 0.98 + across * 0.02, tip])
        belly = curve([root - across * 0.2, root + ahead * 0.32 - across * 0.46, root + ahead * 0.62 - across * 0.42, root + ahead * 0.84 - across * 0.24, tip])
        lock = shape(back, belly[::-1], soft=0.35)
        under = lock * (1 - np.roll(lock, -int(4.4 * size * SCALE), 0))
        picture = lay(picture, rgb(92, 60, 48), blur(np.roll(lock, 2 * SCALE, 0), 1.6 * SCALE) * (0.4 if line else 1.0))
        if line:
            picture = lay(picture, ink, np.maximum.reduce([ribbon(back, (2 * line, 2 * line), 0.3), ribbon(belly, (2 * line, 2 * line), 0.3)]))
            picture = lay(picture, rgb(255, 253, 247), shape(back, belly[::-1], soft=0.2))
            picture = lay(picture, rgb(214, 192, 166), under)
        else:
            picture = lay(picture, toned(deep - (root[1] + tip[1]) / 2, [(-14, (255, 254, 250)), (2, (250, 245, 234)), (18, (232, 219, 200))]), lock)
            picture = lay(picture, rgb(184, 156, 128), blur(under, 0.9 * SCALE) * lock)
        for part, bold in ((0.34, 0.55), (0.66, 0.5)):
            crease = (back * part + belly * (1 - part))[len(back) // 4 : -len(back) // 5]
            picture = lay(picture, rgb(176, 148, 122), ribbon(crease, (0.2, 1.1, 0.2), 0.35) * bold)
    return picture


def soft(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    flat = big.max(2) - big.min(2)
    gray = 1 - ramp(blur(flat, 0.8 * SCALE), 0.24, 0.62)
    fleece = shape(
        [(30, 224), (47, 203.6), (66, 205), (74, 203), (83, 192), (96, 185), (112, 184), (118, 187)], curve([(118, 187), (126, 174), (138, 162), (152, 156)]),
        [(172, 156), (190, 148), (205, 128), (213, 112), (217, 84), (213, 58), (205, 44), (198, 36), (210, 20), (256, 60), (256, 256), (30, 256)], soft=0.8,
    )
    curls = shape([(24, 90), (30, 70), (42, 44), (76, 38), (70, 56), (74, 74), (96, 72), (118, 74), (117, 80), (112, 92), (104, 95), (95, 93), (88, 86), (78, 82), (62, 92), (48, 96), (40, 104), (33, 118), (26, 104)], soft=0.8)
    hollow = shape(curve([(143, 90), (134, 72), (146, 66), (160, 72), (167, 88), (166, 106), (156, 117), (147, 110), (145, 96)]), soft=0.8)
    new = lay(big, toned(big.mean(2), WOOL), np.maximum.reduce([fleece, curls, hollow * 0.8]) * gray)
    new = forelock(new, (60, 58), 0.96)
    return mended(painting, new, difference(big, new))


def anime(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    flat = blur(big.max(2) - big.min(2), 0.8 * SCALE)
    gray = 1 - ramp(flat, 0.28, 0.5)
    fleece = shape(
        [(0, 0), (104, 4), (74, 34), (60, 70), (64, 116), (92, 140)], curve([(111, 148), (121, 160), (142, 171), (158, 184), (168, 203), (171, 210)]),
        [(186, 207), (199, 207), (214, 230), (220, 256), (0, 256)], soft=0.6,
    )
    curls = shape([(178, 88), (180, 72), (196, 68), (199, 50), (214, 50), (229, 66), (229, 90), (218, 98), (204, 90), (190, 84)], soft=0.6)
    hollow = shape(curve([(118, 70), (106, 78), (102, 95), (108, 110), (122, 112), (131, 104), (120, 96), (114, 84), (118, 70)]), soft=0.6)
    new = lay(big, toned(big.mean(2), WOOL), np.maximum.reduce([fleece, curls, hollow]) * gray)
    new = forelock(new, (206, 61), 0.8, ink=rgb(52, 20, 14), line=1.3)
    return mended(painting, new, difference(big, new))
