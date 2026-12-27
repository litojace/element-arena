"""Coilemur's avatars: silver ears and arms, and no bulb."""
import cv2
import numpy as np

from brush import blur, lay
from mend import SCALE, curve, difference, enlarged, ground, mended, places, ramp, rgb, ribbon, shape, toned

# Indigo to silver, a clear step darker than the face. Its light end meets the
# cream it borders, so no seam shows where the two mix.
SILVER = [(0.08, (28, 22, 38)), (0.17, (62, 59, 78)), (0.25, (98, 98, 116)), (0.38, (136, 137, 154)), (0.52, (170, 171, 186)), (0.7, (206, 205, 214)), (0.92, (250, 243, 238))]


def silvered(picture: np.ndarray, where: np.ndarray) -> np.ndarray:
    """Indigo fur in silver gray, its own light and folds kept."""
    calm = np.stack([blur(picture[..., c], 0.5 * SCALE) for c in range(3)], 2)
    flat = calm.max(2) - calm.min(2)
    violet = np.maximum(ramp(calm[..., 2] - calm[..., 0], -0.10, -0.02), (1 - ramp(calm.mean(2), 0.36, 0.5)) * (1 - ramp(flat, 0.16, 0.26)))
    return lay(picture, toned(picture.mean(2), SILVER), blur(violet, 0.4 * SCALE) * where)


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
    # What the bulb lit orange, in the light of day.
    warm = ramp(new[..., 0] - new[..., 2], 0.14, 0.26) * np.maximum(shape([(184, 76), (204, 78), (206, 106), (196, 106), (184, 100)], soft=1), shape([(199, 118), (207, 122), (222, 154), (212, 156), (203, 134)], soft=1) * head)
    new = lay(new, toned(new.mean(2), [(0.2, (70, 58, 72)), (0.5, (150, 132, 140)), (0.65, (212, 190, 184)), (0.8, (244, 224, 208)), (0.95, (255, 248, 242))]), warm)
    # Indigo fur turned light, its own shading kept. The magnet keeps its iron.
    magnet = shape([(138, 74), (138, 60), (150, 42), (168, 36), (186, 42), (196, 60), (194, 82), (200, 104), (186, 104), (163, 92), (171, 70), (179, 66), (178, 56), (168, 52), (158, 60), (154, 76)], soft=0.6)
    near_ears = np.maximum(shape([(20, 40), (60, 8), (104, 84), (86, 93), (60, 104), (34, 134), (18, 100)], soft=0.4), shape([(146, 84), (170, 40), (200, 8), (224, 30), (222, 90), (205, 130), (186, 104), (160, 90)], soft=0.4))
    arms = shape([(40, 214), (68, 200), (76, 197), (100, 204), (128, 207), (156, 204), (172, 198), (184, 206), (196, 224), (198, 240), (150, 256), (146, 226), (140, 212), (130, 207), (118, 207), (106, 214), (98, 230), (96, 256), (40, 250)], soft=0.8)
    new = silvered(new, np.maximum(near_ears * (1 - magnet), arms))
    return mended(painting, new, difference(big, new))


def anime(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    x, y = places()
    ink = rgb(38, 24, 46)
    rim = curve([(218, 34), (222, 48), (224.4, 68), (223, 88), (217, 106), (208, 121), (203, 127)])
    brow = curve([(168, 119.6), (184, 122), (200, 126.6), (213, 133), (227, 142.6)])
    jaw = curve([(227, 142.6), (217, 151), (209, 160)])
    # The bulb, its wires and its light go: backdrop, ear and cheek whole again.
    gone = shape([(190, 90), (204, 90), (212, 95), (224, 92), (240, 104), (256, 108), (256, 160), (226, 158), (216, 152), (206, 160), (200, 128), (188, 112)], soft=0.6)
    seen = np.clip((125 - np.hypot(x - 128, y - 128)) / 2, 0, 1) * shape([(228, 40), (256, 40), (256, 96), (228, 90)], [(228, 40)], soft=1)
    seen = np.maximum(seen, np.clip((125 - np.hypot(x - 128, y - 128)) / 2, 0, 1) * shape([(228, 164), (256, 160), (256, 190), (232, 190)], soft=1))
    new = lay(big, ground(big, seen, 14), gone)
    # The far ear's foot is the near ear's, mirrored to its place.
    near = cv2.remap(big.astype(np.float32), ((94 - (x - 169) * 1.2) * SCALE).astype(np.float32), ((y + 5) * SCALE).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    foot = shape(rim, brow[::-1], [(168, 100), (204, 40)], soft=0.3) * shape([(170, 106), (188, 108), (194.5, 98), (195.5, 84), (208, 86), (212, 74), (230, 70), (228, 132), (168, 126)], soft=0.4)
    new = lay(new, rgb(186, 162, 160), shape([(189.6, 88), (199, 88), (199, 106), (189.6, 106)], soft=0.4) * gone)
    new = lay(new, near, foot)
    outside = curve([(213, 70), (212, 84), (210, 97), (204, 109), (195, 119)])
    new = lay(new, rgb(44, 37, 72), foot * shape(outside, [(200, 130), (230, 130), (230, 70)], soft=0.3))
    new = lay(new, rgb(96, 84, 130), foot * shape(curve([(217, 84), (221, 84), (217, 99), (209, 112)]), curve([(209, 112), (214, 98), (217, 84)]), soft=0.4))
    cheek = shape(brow, jaw, [(196, 160), (190, 124)], soft=0.3) * ramp(x, 196, 204)
    new = lay(new, rgb(248, 228, 208), cheek)
    new = lay(new, rgb(214, 190, 190), cheek * shape(brow, brow[::-1] + (-1.5, 5), soft=0.3))
    new = lay(new, rgb(255, 252, 250), ribbon(curve([(205, 134), (214, 138), (223, 143)]), (0.4, 2.6, 0.6), 0.4) * gone)
    lines = np.maximum.reduce([ribbon(rim, (3, 3.2, 2.6), 0.3) * gone, ribbon(brow, (1.8, 2.2, 2.4), 0.3) * gone, ribbon(jaw, (2.6, 2.6), 0.3)])
    new = lay(new, ink, lines)
    ears = np.maximum(shape([(20, 100), (28, 60), (40, 20), (60, 24), (108, 76), (104, 110), (95, 127), (66, 128), (46, 137), (30, 124)], soft=0.4), shape([(150, 112), (158, 76), (178, 40), (206, 20), (226, 36), (230, 80), (212, 126), (200, 127), (184, 122), (166, 121)], soft=0.4))
    magnet = shape([(133, 98), (133, 80), (141, 78), (144, 58), (158, 44), (176, 43), (190, 52), (196, 68), (192, 86), (194, 92), (188, 108), (167, 102), (171, 84), (178, 82), (180, 70), (174, 61), (164, 62), (156, 72), (158, 84), (155, 99)], soft=0.5)
    arms = shape([(58, 236), (62, 214), (76, 199), (100, 207), (120, 214), (136, 214), (160, 206), (182, 198), (194, 212), (200, 238), (150, 256), (146, 246), (152, 232), (148, 224), (130, 232), (112, 226), (108, 232), (118, 250), (112, 256), (76, 256)], soft=0.6)
    new = silvered(new, np.maximum(ears * (1 - magnet), arms))
    return mended(painting, new, difference(big, new))
