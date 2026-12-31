"""Wombolder's avatars: the green gem on its head becomes the stone with a leaf."""
import numpy as np

from brush import blur, lay
from mend import SCALE, curve, difference, enlarged, mended, places, rgb, ribbon, shape, toned


def soft(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    x, y = places()
    rock = shape(curve([(79.6, 57), (82, 49), (91, 40.6), (104, 35), (118, 35.4), (128, 43), (131, 53)]), curve([(131, 53), (122, 59), (108, 64), (94, 66.6), (83, 64), (79.6, 57)]), soft=0.4)
    new = lay(big, rgb(120, 74, 44), blur(np.roll(rock, (2 * SCALE, SCALE), (0, 1)), 1.6 * SCALE) * 0.55)
    # The stem and the leaf, lit from the upper left as the painting is.
    stem = curve([(110, 40), (111, 32), (115, 25)])
    leaf = shape(curve([(113, 28), (112, 17), (121, 8), (135, 4.6)]), curve([(135, 4.6), (134, 17), (126, 26), (113, 28)]), soft=0.3)
    new = lay(new, rgb(62, 100, 34), ribbon(stem, (3.4, 2.6), 0.4))
    new = lay(new, toned((x - 112) * 0.5 + (y - 6), [(2, (206, 240, 120)), (10, (150, 208, 64)), (20, (98, 160, 42)), (30, (62, 112, 34))]), leaf)
    new = lay(new, rgb(74, 126, 36), ribbon(curve([(113, 28), (122, 18), (133, 7)]), (1.5, 1.0, 0.3), 0.4) * 0.85)
    face = toned((x - 80) * 0.35 + (y - 36), [(2, (208, 204, 212)), (12, (164, 160, 172)), (24, (116, 110, 124)), (38, (66, 58, 72))])
    new = lay(new, face, rock)
    top = shape(curve([(86, 51), (95, 42.6), (106, 38), (116, 38.6)]), [(121, 44), (108, 47.6), (96, 52)], soft=1.0)
    new = lay(new, rgb(232, 230, 236), top * 0.5)
    new = lay(new, rgb(74, 66, 82), ribbon(curve([(121, 44), (119, 51), (113, 57)]), (0.4, 1.1, 0.3), 0.5) * 0.7)
    new = lay(new, rgb(92, 68, 72), ribbon(curve([(83, 63.4), (94, 65.8), (108, 63.4), (122, 58.4), (130, 53)]), (0.4, 1.6, 0.4), 0.7) * 0.6)
    return mended(painting, new, difference(big, new))


def anime(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    ink = rgb(28, 14, 22)
    # The leaf behind the stone, in two flat greens.
    upper = curve([(117, 24), (114, 14), (122, 7), (138, 5.6)])
    lower = curve([(138, 5.6), (138, 16), (130, 23), (117, 24)])
    leaf = shape(upper, lower, soft=0.25)
    new = lay(big, ink, ribbon(curve([(115, 32), (115, 27), (118, 22)]), (5.4, 4.6), 0.3))
    new = lay(new, rgb(88, 156, 40), ribbon(curve([(115, 32), (115, 27), (118, 22)]), (2.2, 1.8), 0.3))
    new = lay(new, rgb(150, 214, 58), leaf)
    new = lay(new, rgb(92, 164, 40), shape(curve([(117, 24), (126, 15.6), (138, 5.6)]), lower, soft=0.25))
    new = lay(new, rgb(226, 250, 150), ribbon(curve([(117.4, 17), (120.6, 11.6), (127, 9)]), (0.4, 1.6, 0.4), 0.3))
    new = lay(new, ink, np.maximum(ribbon(upper, (1.6, 2.5, 1.6), 0.3), ribbon(lower, (1.6, 2.5, 1.6), 0.3)))
    # The stone: light on its top, two steps of shade below.
    edge = curve([(89.5, 46), (93, 37), (103, 29.6), (117, 26.4), (131, 27.6), (140.4, 34.6), (141.4, 41), (133, 46.6), (118, 50.6), (102, 52.4), (92, 51.4), (89.5, 46)])
    rock = shape(edge, soft=0.25)
    new = lay(new, rgb(148, 146, 162), rock)
    new = lay(new, rgb(98, 94, 116), rock * shape(curve([(86, 46), (100, 46.4), (118, 43), (132, 38), (146, 31)]), [(146, 60), (86, 60)], soft=0.3))
    new = lay(new, rgb(196, 196, 210), rock * shape(curve([(92, 43), (97, 35), (107, 30), (121, 28)]), curve([(121, 32), (110, 35), (100, 41), (92, 43)]), soft=0.3))
    new = lay(new, (1, 1, 1), ribbon(curve([(98, 37.6), (103, 33.4), (110, 31)]), (0.4, 2.4, 0.5), 0.3) * 0.95)
    new = lay(new, rgb(66, 60, 84), ribbon(curve([(131, 28), (129, 35), (123, 40)]), (0.6, 1.3, 0.3), 0.3))
    new = lay(new, ink, ribbon(edge, (3.0, 3.0), 0.3))
    return mended(painting, new, difference(big, new))
