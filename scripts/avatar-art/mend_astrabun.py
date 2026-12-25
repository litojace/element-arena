"""Astrabun's avatars: the dark crescent on its brow turns gold, with the
painting's own light on it."""
import numpy as np

from brush import blur, lay, lighten
from mend import SCALE, curve, enlarged, mended, places, rgb, ribbon, shape, toned


def soft(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    outer = curve([(147, 67), (138, 66), (127, 70), (118.5, 78.5), (114, 90), (114.6, 98.5), (119, 107), (127, 112.6), (137, 114), (146, 111.6), (152, 108)])
    inner = curve([(152, 108), (143, 107), (135.5, 102), (131.6, 94), (131.4, 86), (134, 77.5), (140, 70.5), (147, 67)])
    moon = shape(outer, inner, soft=0.5)
    gold = toned(big.mean(2), [(0.12, (196, 112, 26)), (0.24, (232, 158, 42)), (0.36, (250, 194, 70)), (0.55, (255, 226, 122)), (0.8, (255, 247, 206))])
    # Lit from above, as the gold star eyes are.
    gold = lay(gold, rgb(255, 238, 160), ribbon(outer + (2.6, 1.2), (0.2, 2.0, 3.2, 2.0, 0.3), 1.0) * 0.6)
    new = lighten(big, rgb(255, 214, 120), blur(moon, 5 * SCALE) * 0.22)
    new = lay(new, gold, moon)
    return mended(painting, new, np.maximum(moon, blur(moon, 5 * SCALE) * 2).clip(0, 1))


def anime(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    outer = curve([(137.5, 104.5), (128, 107), (118, 114), (111, 124), (109.6, 134), (112, 146), (119.5, 154), (130, 157.6), (140, 156.6), (146, 154), (150, 150.5)])
    inner = curve([(150, 150.5), (141, 151), (133, 146), (127, 138), (125, 128), (126.5, 118), (131, 110), (137.5, 104.5)])
    moon = shape(outer, inner)
    gold = toned(big.mean(2), [(0.16, (222, 138, 34)), (0.34, (232, 150, 40)), (0.52, (252, 192, 62)), (0.8, (255, 228, 112)), (1, (255, 250, 214))])
    new = lay(big, gold, moon)
    edge = np.maximum(ribbon(outer, (0.8, 2.3, 2.4, 2.3, 0.8), 0.3), ribbon(inner, (0.8, 2.2, 2.2, 2.2, 0.8), 0.3))
    new = lay(new, rgb(44, 14, 72), edge)
    return mended(painting, new, np.maximum(moon, edge))


def gloss(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    outer = curve([(143, 78.6), (134.5, 80.4), (127, 87), (124.2, 96.5), (126.4, 106), (133.4, 112.8), (143, 115), (151, 112.8), (157, 108)])
    inner = curve([(157, 108), (148, 106.6), (141, 101), (137.4, 93), (138.2, 85.5), (143, 78.6)])
    moon = shape(outer, inner)
    x, y = places()
    gold = toned(x + (y - 96) * 0.25, [(124, (255, 240, 164)), (131, (255, 222, 112)), (138, (246, 186, 66)), (150, (232, 158, 48))])
    gold = lay(gold, rgb(255, 250, 220), ribbon(outer[8:-20] + (3.4, 0.6), (0.2, 1.8, 2.2, 0.2), 0.6) * 0.8)
    new = lay(big, gold, moon)
    edge = np.maximum(ribbon(outer, (0.8, 1.9, 2.0, 1.9, 0.8), 0.3), ribbon(inner, (0.8, 1.8, 1.8, 1.8, 0.8), 0.3))
    return mended(painting, lay(new, rgb(62, 28, 74), edge), np.maximum(moon, edge))
