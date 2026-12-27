"""Cragmuff's avatars: cream wool for the gray stone, and a white tuft."""
import numpy as np

from brush import blur, lay
from mend import SCALE, curve, difference, enlarged, mended, ramp, shape, toned

WOOL = [(0.1, (52, 28, 22)), (0.2, (104, 72, 54)), (0.32, (150, 112, 80)), (0.46, (206, 174, 132)), (0.6, (238, 216, 180)), (0.76, (252, 240, 216)), (0.95, (255, 253, 246))]
# The tuft on the brow: warm white, the painting's own shadows kept.
TUFT = [(0.06, (42, 16, 12)), (0.2, (88, 62, 52)), (0.34, (138, 112, 94)), (0.46, (194, 165, 134)), (0.58, (234, 213, 184)), (0.7, (252, 242, 224)), (0.8, (255, 251, 242)), (0.95, (255, 255, 253))]


def soft(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    flat = big.max(2) - big.min(2)
    gray = 1 - ramp(blur(flat, 0.8 * SCALE), 0.24, 0.62)
    fleece = shape(
        [(30, 224), (47, 203.6), (66, 205), (74, 203), (83, 192), (96, 185), (112, 184), (118, 187)], curve([(118, 187), (126, 174), (138, 162), (152, 156)]),
        [(172, 156), (190, 148), (205, 128), (213, 112), (217, 84), (213, 58), (205, 44), (198, 36), (210, 20), (256, 60), (256, 256), (30, 256)], soft=0.8,
    )
    curls = shape([(70, 71), (82, 72), (96, 74), (118, 72), (117, 80), (112, 92), (104, 98), (95, 97), (88, 86), (78, 86), (70, 88)], soft=0.8)
    hollow = shape(curve([(143, 90), (134, 72), (146, 66), (160, 72), (167, 88), (166, 106), (156, 117), (147, 110), (145, 96)]), soft=0.8)
    new = lay(big, toned(big.mean(2), WOOL), np.maximum.reduce([fleece, curls, hollow * 0.8]) * gray)
    main = shape(curve([(35.6, 76), (36, 68), (44, 58), (52, 54), (60, 53), (67, 56), (71.4, 64), (72, 73), (70, 82), (64, 90), (55, 93.6), (45, 90), (38, 84), (35.6, 76)]), soft=0.4)
    behind = shape([(20, 88), (24, 78), (30, 71), (34.4, 69)], curve([(34.4, 69), (34.6, 62), (38, 54), (44, 49.6), (50, 48.4), (55.6, 50)]), curve([(55.6, 50), (62, 45), (68, 43), (74, 43)]), [(68, 56), (56, 70), (50, 92), (46, 96), (40, 98), (34, 88), (26, 96), (22, 92)], soft=0.4)
    falling = shape(curve([(25, 104), (26, 96), (29.6, 90), (34, 88.6), (38, 93), (38.4, 100), (36, 108), (32, 115), (28, 118)]), [(26, 112)], soft=0.7)
    new = lay(new, toned(big.mean(2), TUFT), np.maximum.reduce([main, behind, falling]))
    return mended(painting, new, difference(big, new))


def anime(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    flat = blur(big.max(2) - big.min(2), 0.8 * SCALE)
    gray = 1 - ramp(flat, 0.28, 0.5)
    fleece = shape(
        [(0, 0), (104, 4), (74, 34), (60, 70), (64, 116), (92, 140)], curve([(111, 148), (121, 160), (142, 171), (158, 184), (168, 203), (171, 210)]),
        [(186, 207), (199, 207), (214, 230), (220, 256), (0, 256)], soft=0.6,
    )
    hollow = shape(curve([(118, 70), (106, 78), (102, 95), (108, 110), (122, 112), (131, 104), (120, 96), (114, 84), (118, 70)]), soft=0.6)
    new = lay(big, toned(big.mean(2), WOOL), np.maximum(fleece, hollow) * gray)
    # The tuft: behind the near horn, in front of the far one.
    tuft = shape(curve([(200.6, 54), (208, 53.6), (216, 57.4), (223, 65), (226.4, 74), (226.6, 82), (224, 90), (219, 94)]), [(215, 92.6), (210, 94.4), (208, 92), (202, 87.6), (202.6, 70)], soft=0.3)
    root = shape(curve([(180.6, 84), (183, 79), (188, 75.4), (194.6, 72.4)]), [(198, 75), (201, 80), (201, 86), (194, 84), (186, 84)], soft=0.4)
    new = lay(new, toned(big.mean(2), TUFT), np.maximum(tuft, root))
    return mended(painting, new, difference(big, new))
