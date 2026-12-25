"""Cragmuff's avatar: cream wool for the gray stone, and a white forelock."""
import numpy as np

from brush import blur, lay
from mend import SCALE, curve, enlarged, mended, places, ramp, rgb, ribbon, shape, toned

WOOL = [(0.12, (84, 56, 42)), (0.3, (150, 112, 80)), (0.46, (206, 174, 132)), (0.6, (238, 216, 180)), (0.76, (252, 240, 216)), (0.95, (255, 253, 246))]
# Each lock: its root's two sides, its tip and how it bends, back ones first.
LOCKS = [
    ((38, 56), (64, 44), (25, 88), (25, 66)), ((58, 44), (82, 56), (95, 88), (93, 68)), ((42, 52), (66, 46), (38, 101), (34, 76)),
    ((56, 46), (80, 54), (76, 98), (81, 76)), ((46, 48), (74, 50), (57, 104), (57, 78)),
]


def forelock(picture: np.ndarray) -> np.ndarray:
    x, y = places()
    for left, right, tip, bend in LOCKS:
        left, right, tip, bend = (np.array(p, float) for p in (left, right, tip, bend))
        side = (right - left) * 0.5
        lock = shape(curve([left, bend - side * 0.95, tip * 0.8 + bend * 0.2 - side * 0.62, tip]), curve([tip, tip * 0.8 + bend * 0.2 + side * 0.62, bend + side * 1.0, right]), curve([right, (left + right) / 2 - (0, 8), left]), soft=0.35)
        picture = lay(picture, rgb(112, 78, 62), blur(np.roll(lock, (2 * SCALE, SCALE), (0, 1)), 1.8 * SCALE) * 0.5)
        spine = curve([(left + right) / 2, bend, tip])
        near = np.min([np.hypot(x - a, y - b) for a, b in spine[::4]], 0) / np.linalg.norm(side)
        shade = toned(near * 0.6 + ramp(y, 50, 108) * 0.5 + (x - spine[:, 0].mean()) * 0.012, [(0, (255, 255, 252)), (0.4, (253, 248, 238)), (0.8, (238, 222, 198)), (1.2, (198, 168, 138))])
        picture = lay(picture, shade, lock)
        picture = lay(picture, rgb(196, 168, 140), ribbon(spine[len(spine) // 4 :] + side * 0.22, (0.3, 1.0, 0.3), 0.4) * 0.6)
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
    new = forelock(new)
    changed = np.abs(new - big).max(2)
    return mended(painting, new, blur(np.clip(changed * 40, 0, 1), 0.4 * SCALE))
