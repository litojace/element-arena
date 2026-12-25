"""Wombolder's avatar: a stone with a leaf on its head, and plain fur where the strap and plate were."""
import numpy as np

from brush import blur, lay
from mend import SCALE, curve, enlarged, fur, mended, places, ramp, rgb, ribbon, shape, toned


def stone(picture: np.ndarray) -> np.ndarray:
    x, y = places()
    rock = shape(curve([(79.6, 57), (82, 49), (91, 40.6), (104, 35), (118, 35.4), (128, 43), (131, 53)]), curve([(131, 53), (122, 59), (108, 64), (94, 66.6), (83, 64), (79.6, 57)]), soft=0.4)
    picture = lay(picture, rgb(120, 74, 44), blur(np.roll(rock, (2 * SCALE, SCALE), (0, 1)), 1.6 * SCALE) * 0.55)
    # The stem and the leaf, lit from the upper left as the painting is.
    stem = curve([(110, 40), (111, 32), (115, 25)])
    leaf = shape(curve([(113, 28), (112, 17), (121, 8), (135, 4.6)]), curve([(135, 4.6), (134, 17), (126, 26), (113, 28)]), soft=0.3)
    picture = lay(picture, rgb(62, 100, 34), ribbon(stem, (3.4, 2.6), 0.4))
    picture = lay(picture, toned((x - 112) * 0.5 + (y - 6), [(2, (206, 240, 120)), (10, (150, 208, 64)), (20, (98, 160, 42)), (30, (62, 112, 34))]), leaf)
    picture = lay(picture, rgb(74, 126, 36), ribbon(curve([(113, 28), (122, 18), (133, 7)]), (1.5, 1.0, 0.3), 0.4) * 0.85)
    face = toned((x - 80) * 0.35 + (y - 36), [(2, (208, 204, 212)), (12, (164, 160, 172)), (24, (116, 110, 124)), (38, (66, 58, 72))])
    picture = lay(picture, face, rock)
    top = shape(curve([(86, 51), (95, 42.6), (106, 38), (116, 38.6)]), [(121, 44), (108, 47.6), (96, 52)], soft=1.0)
    picture = lay(picture, rgb(232, 230, 236), top * 0.5)
    picture = lay(picture, rgb(74, 66, 82), ribbon(curve([(121, 44), (119, 51), (113, 57)]), (0.4, 1.1, 0.3), 0.5) * 0.7)
    return lay(picture, rgb(92, 68, 72), ribbon(curve([(83, 63.4), (94, 65.8), (108, 63.4), (122, 58.4), (130, 53)]), (0.4, 1.6, 0.4), 0.7) * 0.6)


def soft(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    x, y = places()
    new = stone(big)
    chin = curve([(48, 181), (60, 190), (76, 195), (94, 196), (108, 192), (119, 181.6), (132, 174.6), (148, 169.6), (170, 167), (192, 167.4), (216, 163), (244, 154)])
    under_chin = shape(chin, [(256, 154), (256, 256), (36, 256), (36, 181)], soft=0.7)
    belly = shape(curve([(48, 226), (54, 219), (66, 216.4), (75, 220), (83, 230), (86, 246)]), [(86, 256), (40, 256)], soft=0.6)
    # Body, from its left edge back to the shoulder.
    body = shape(curve([(34, 232), (41, 216.6), (51, 205.6), (63, 198), (76, 193)]), [(256, 150), (256, 256), (34, 256)], soft=0.5) * under_chin * (1 - belly)
    chest = toned(x + (y - 210) * 0.3, [(52, (214, 164, 122)), (76, (196, 146, 106)), (110, (164, 116, 80)), (140, (120, 80, 54))])
    new = lay(new, chest, body)
    # The stone on its back, mossy along the top, behind the shoulder.
    pack = shape(curve([(186, 184), (194, 170), (214, 162), (236, 154), (256, 150)]), [(256, 230), (200, 200)], soft=0.5) * under_chin
    new = lay(new, toned((x - 190) * 0.2 + (y - 160), [(0, (150, 144, 158)), (14, (112, 104, 122)), (34, (72, 62, 84))]), pack)
    ridge = curve([(192, 176), (204, 174.5), (216, 171), (230, 167), (244, 162), (256, 158)], 40)
    bumps = 7 + 1.6 * np.sin(np.arange(len(ridge)) * 0.31) + 0.9 * np.sin(np.arange(len(ridge)) * 0.83 + 1)
    moss = ribbon(ridge, bumps * 1.5, 0.5) * pack
    new = lay(new, rgb(44, 40, 50), blur(np.roll(moss, 2 * SCALE, 0), 1.4 * SCALE) * pack * 0.6)
    new = lay(new, toned(y + (x - 192) * 0.28, [(168, (150, 178, 74)), (175, (118, 150, 58)), (182, (74, 102, 42))]), moss)
    new = fur(new, moss, lambda a, b: (0.3, 1), 9, 60, length=(2, 4), light=rgb(196, 220, 116), dark=rgb(58, 84, 34), strength=0.5)
    # The shoulder and arm: one round form, lit along its top.
    top = curve([(132, 256), (131, 236), (137, 215), (150, 199), (169, 188), (192, 183), (216, 185), (238, 194), (256, 210)])
    arm = shape(top, [(256, 256)], soft=0.6) * under_chin
    new = lay(new, rgb(78, 46, 30), blur(np.roll(arm, (-2 * SCALE, -2 * SCALE), (0, 1)), 3 * SCALE) * body * 0.7)
    deep = np.hypot((x - 200) / 1.12, y - 250)
    new = lay(new, toned(-deep, [(-66, (236, 188, 144)), (-58, (218, 168, 124)), (-44, (202, 152, 110)), (-20, (182, 132, 94)), (0, (166, 116, 82))]), arm)
    new = lay(new, rgb(120, 82, 84), arm * ramp(x, 196, 246) * 0.45)
    # The head's shadow falls on both.
    new = lay(new, rgb(74, 42, 30), body * blur(np.roll(1 - under_chin, 7 * SCALE, 0), 4 * SCALE) * 0.8)
    new = fur(new, body * (1 - pack * (1 - arm)), lambda a, b: (0.6, 1), 15, 70, length=(2.5, 5), light=rgb(238, 196, 152), dark=rgb(112, 70, 44), strength=0.36)
    # The edge against the backdrop catches the light, as on the head.
    new = lay(new, rgb(255, 236, 214), ribbon(curve([(38, 223), (42, 216.8), (51.6, 206.2), (63, 198.8)]), (1.6, 1.5, 0.3), 0.5) * 0.8)
    changed = np.abs(new - big).max(2)
    return mended(painting, new, blur(np.clip(changed * 40, 0, 1), 0.4 * SCALE))
