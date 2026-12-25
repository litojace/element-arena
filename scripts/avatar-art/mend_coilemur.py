"""Coilemur's avatar: light ears and arms, and no bulb."""
import numpy as np

from brush import blur, lay
from mend import SCALE, curve, enlarged, ground, mended, places, ramp, rgb, ribbon, shape, toned

FUR = [(0.08, (112, 102, 122)), (0.2, (152, 143, 160)), (0.34, (190, 182, 196)), (0.5, (218, 212, 222)), (0.75, (248, 244, 248))]


def soft(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    x, y = places()
    far_ear = curve([(204, 26), (212, 40), (217, 62), (217, 82), (213, 102), (207, 118), (203.6, 127.6)])
    # The bulb, its wires and its light go: pink backdrop, then the ear's own edge.
    head = shape(curve([(170, 92), (186, 103), (197, 116), (204, 128), (210, 142), (216, 152)]), [(216, 180), (120, 180), (120, 92)], soft=0.6)
    lit = shape([(200, 84), (222, 76), (256, 82), (256, 172), (214, 166), (214, 152), (200, 124)], soft=3)
    ear = shape(far_ear, [(192, 112), (196, 80), (200, 40)], soft=0.4)
    seen = np.clip((125 - np.hypot(x - 128, y - 128)) / 2, 0, 1) * (1 - np.clip(blur(lit, 5 * SCALE) * 3, 0, 1)) * (1 - head) * ramp(x, 214, 220) * (1 - shape([(200, 158), (256, 158), (256, 256), (180, 256)], soft=2))
    tail = shape(curve([(204, 176), (212, 167), (224, 163.4), (236, 168), (243, 180)]), [(243, 256), (190, 256)], soft=0.5)
    new = lay(big, ground(big, seen, 26), lit * (1 - head) * (1 - ear) * (1 - tail))
    low = ear * ramp(y, 84, 92) * ramp(x - (y - 90) * -0.36, 201, 205) * (1 - head)
    new = lay(new, toned(x + (y - 90) * 0.4, [(200, (52, 40, 70)), (209, (66, 52, 88)), (216, (104, 88, 124))]), low)
    # Indigo fur turned light, its own shading kept. The magnet keeps its iron.
    magnet = shape([(138, 74), (138, 60), (150, 42), (168, 36), (186, 42), (196, 60), (194, 82), (200, 104), (186, 104), (163, 92), (171, 70), (179, 66), (178, 56), (168, 52), (158, 60), (154, 76)], soft=0.6)
    near_ears = np.maximum(shape([(20, 40), (60, 8), (104, 84), (86, 93), (60, 104), (34, 134), (18, 100)], soft=0.4), shape([(146, 84), (170, 40), (200, 8), (224, 30), (222, 90), (205, 130), (186, 104), (160, 90)], soft=0.4))
    arms = shape([(40, 214), (68, 200), (76, 197), (100, 204), (128, 207), (156, 204), (172, 198), (184, 206), (196, 224), (198, 240), (150, 256), (146, 226), (140, 212), (130, 207), (118, 207), (106, 214), (98, 230), (96, 256), (40, 250)], soft=0.8)
    violet = np.maximum(ramp(new[..., 2] - new[..., 0], -0.12, -0.04), (1 - ramp(new.mean(2), 0.40, 0.52)) * (1 - ramp(new.max(2) - new.min(2), 0.16, 0.26)))
    violet = blur(violet, 0.35 * SCALE)
    where = np.maximum(near_ears * (1 - magnet), arms) * violet
    new = lay(new, toned(new.mean(2), FUR), where)
    changed = np.abs(new - big).max(2)
    return mended(painting, new, blur(np.clip(changed * 40, 0, 1), 0.4 * SCALE))
