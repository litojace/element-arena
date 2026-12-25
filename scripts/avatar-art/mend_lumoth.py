"""Lumoth's avatars: feathered antennae with one bead each, and a fluffy tuft."""
import numpy as np

from brush import blur, lay, lighten
from mend import SCALE, curve, difference, enlarged, ground, mended, places, ramp, rgb, ribbon, shape, toned

MIDDLE = 272  # Left x + right x of the two antennae.
SHAFT = [(120, 97), (113, 75), (104, 56), (92, 41), (76, 32)]
PUFFS = [(131, 88, 11), (145, 90, 12), (121, 95, 11), (154, 99, 10), (116, 107, 9), (138, 100, 14), (157, 110, 8), (126, 111, 12), (146, 113, 12), (135, 118, 8)]


def feather(picture: np.ndarray, side: int) -> np.ndarray:
    """One antenna: barbs on both sides of a shaft, and a glowing bead at its tip."""
    place = (lambda p: p) if side < 0 else (lambda p: p * (-1, 1) + (MIDDLE, 0))
    shaft = curve(SHAFT, 40)
    count = len(shaft)
    for k in np.linspace(0.20, 0.93, 11):
        at = shaft[int(k * (count - 1))]
        ahead = shaft[min(int(k * (count - 1)) + 3, count - 1)] - at
        ahead /= np.linalg.norm(ahead)
        across = np.array([-ahead[1], ahead[0]])
        long = 21 * np.sin(np.pi * (0.16 + 0.72 * k)) ** 0.8
        for turn in (1, -1):
            reach = long * (1 if turn < 0 else 0.86)
            barb = place(curve([at, at + across * turn * reach * 0.55 + ahead * reach * 0.12, at + across * turn * reach * 0.95 + ahead * reach * 0.5], 14))
            picture = lay(picture, rgb(34, 124, 92), ribbon(barb + (0.3, 1.0), (2.9, 2.6, 0.8), 0.35) * 0.9)
            picture = lay(picture, rgb(112, 226, 172), ribbon(barb, (2.6, 2.3, 0.7), 0.3))
            picture = lay(picture, rgb(214, 255, 232), ribbon(barb - (0, 0.5), (0.7, 1.0, 0.3), 0.3) * 0.8)
    line = place(shaft)
    picture = lay(picture, rgb(30, 112, 84), ribbon(line + (0.9 * -side * -1, 1.0), (5.6, 4.4, 2.8), 0.4) * 0.85)
    picture = lay(picture, rgb(134, 236, 186), ribbon(line, (5.0, 3.9, 2.4), 0.3))
    picture = lay(picture, rgb(232, 255, 242), ribbon(line - (0.7, 0.7), (1.6, 1.3, 0.8), 0.4) * 0.85)
    x, y = places()
    tip = line[-1]
    r = np.hypot(x - tip[0], y - tip[1])
    picture = lighten(picture, rgb(255, 226, 90), np.exp(-((r / 19) ** 2)) * 0.5 + np.exp(-((r / 9.5) ** 2)) * 0.45)
    bead = toned(np.hypot(x - tip[0] + 1.4, y - tip[1] + 1.6), [(0, (255, 255, 236)), (2.4, (255, 246, 150)), (5, (252, 206, 60)), (7.4, (222, 152, 30))])
    return lay(picture, bead, np.clip((5.4 - r) * SCALE * 0.6 + 0.5, 0, 1))


def tuft(picture: np.ndarray) -> np.ndarray:
    x, y = places()
    whole = np.max([np.clip((r - np.hypot(x - cx, y - cy)) * 2 + 0.5, 0, 1) for cx, cy, r in PUFFS], 0)
    # Its shadow on the brow.
    picture = lay(picture, rgb(40, 128, 96), blur(np.roll(whole, 3 * SCALE, 0), 1.8 * SCALE) * 0.62)
    for cx, cy, r in PUFFS:
        far = np.hypot(x - cx, y - cy) / r
        puff = np.clip((1 - far) * r * 2 + 0.5, 0, 1)
        picture = lay(picture, rgb(118, 174, 150), blur(np.roll(puff, SCALE, 0), 1.6 * SCALE) * whole * 0.26)
        dim = np.hypot(x - cx + r * 0.3, y - cy + r * 0.45) / r
        picture = lay(picture, toned(dim, [(0.3, (255, 255, 255)), (0.9, (250, 254, 251)), (1.25, (224, 241, 232)), (1.6, (186, 218, 203))]), puff)
    return picture


def soft(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    x, y = places()
    covered = np.zeros_like(x)
    for side in (-1, 1):
        flip = (lambda p: p) if side < 0 else (lambda p: p * (-1, 1) + (262, 0))
        for line, wide in (
            ([(118, 98), (112, 74), (103, 50), (92, 33)], 11), ([(107, 60), (98, 50), (84, 47), (72, 52), (64, 64)], 11),
            ([(112, 74), (102, 65), (90, 65), (78, 72), (70, 84)], 11), ([(114, 86), (106, 81), (96, 83), (86, 90), (81, 101)], 11),
        ):
            covered = np.maximum(covered, ribbon(flip(curve(line)), (wide + 3, wide + 3), 1))
        covered = np.maximum(covered, ribbon(flip(curve([(92, 28), (76, 26), (62, 34), (53, 48), (52, 62)])), (40, 40, 46), 2))
    covered = np.maximum(covered, ribbon(curve([(166, 30), (182, 22), (200, 26), (210, 42), (206, 62)]), (42, 40, 44), 2))
    head = shape(curve([(66, 124), (76, 112), (92, 102), (112, 95), (136, 92), (160, 95), (178, 103), (191, 116), (196, 126)]), [(196, 200), (66, 200)], soft=0.6)
    wings = np.maximum(shape([(0, 90), (40, 100), (70, 122), (70, 200), (0, 200)], soft=1), shape([(256, 90), (218, 102), (190, 122), (190, 200), (256, 200)], soft=1))
    inside = np.clip((125 - np.hypot(x - 128, y - 128)) / 2, 0, 1)
    yellow = np.minimum(big[..., 0], big[..., 1]) - big[..., 2]
    glow = np.clip(blur(ramp(yellow, 0.2, 0.3), 3 * SCALE) * 3, 0, 1)
    covered = np.maximum(covered, glow)
    seen = inside * (1 - np.maximum.reduce([covered, head, wings]))
    sky = ground(big, np.clip(seen, 0, 1), 7)
    clear = covered * (1 - head) * (1 - wings)
    new = lay(big, sky, clear)
    for side in (-1, 1):
        new = feather(new, side)
    new = tuft(new)
    return mended(painting, new, difference(big, new))


INK = rgb(4, 46, 48)
ANIME_SHAFTS = [[(94, 90), (86, 66), (74, 48), (55, 38)], [(108, 88), (119, 62), (136, 45), (160, 36)]]
ANIME_PUFFS = [(66, 98, 11), (81, 89, 13), (101, 84, 15), (121, 88, 13), (137, 98, 11), (145, 107, 8), (76, 103, 9), (94, 102, 11), (113, 103, 10), (130, 107, 9)]


def inked_feather(picture: np.ndarray, points) -> np.ndarray:
    shaft = curve(points, 40)
    count = len(shaft)
    barbs = []
    for k in np.linspace(0.3, 0.84, 5):
        at = shaft[int(k * (count - 1))]
        ahead = shaft[int(k * (count - 1)) + 3] - at
        ahead /= np.linalg.norm(ahead)
        across = np.array([-ahead[1], ahead[0]])
        long = 23 * np.sin(np.pi * (0.2 + 0.66 * k)) ** 0.8
        barbs += [curve([at, at + across * s * long * 0.55 + ahead * long * 0.1, at + across * s * long * 0.9 + ahead * long * 0.55], 14) for s in (1, -1)]
    x, y = places()
    r = np.hypot(x - shaft[-1][0], y - shaft[-1][1])
    picture = lighten(picture, rgb(255, 240, 70), (np.exp(-((r / 17) ** 2)) * 0.55 + np.exp(-((r / 10) ** 2)) * 0.45).clip(0, 1))
    for wide, color in (((9.6, 11.4, 8.6, 3.2), INK), ((5.4, 7.2, 5.2, 0.8), rgb(92, 214, 152))):
        for barb in barbs:
            picture = lay(picture, color, ribbon(barb, wide, 0.3))
        if color is INK:
            picture = lay(picture, INK, ribbon(shaft, (9.4, 8, 6), 0.3))
            picture = lay(picture, rgb(34, 138, 108), ribbon(shaft[8:], (4, 20, 26, 22, 4), 0.3))
    for barb in barbs:
        picture = lay(picture, rgb(210, 255, 226), ribbon(barb - (0.3, 1.2), (0.4, 1.7, 0.4), 0.3) * 0.9)
    picture = lay(picture, rgb(92, 214, 152), ribbon(shaft, (5.6, 4.6, 3), 0.3))
    picture = lay(picture, rgb(236, 255, 244), ribbon(shaft - (0.9, 0.7), (2.0, 1.8, 1.1), 0.3))
    disc = lambda size: np.clip((size - r) * SCALE * 0.7 + 0.5, 0, 1)
    picture = lay(picture, rgb(250, 226, 40), disc(8.4))
    return lay(picture, rgb(255, 255, 232), disc(6.2))


def anime(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    x, y = places()
    branches = [[(92, 96), (128, 48), (160, 29), (190, 42)], [(108, 62), (104, 42), (84, 30), (58, 46)], [(126, 46), (128, 26), (112, 12), (92, 20)], [(94, 78), (94, 62), (82, 56), (68, 68)], [(122, 64), (140, 53), (162, 58), (175, 76)], [(106, 78), (126, 72), (146, 76), (160, 92)]]
    covered = np.max([ribbon(curve(line), (17, 17), 1) for line in branches], 0)
    for cx, cy, r in ((52, 57, 24), (90, 28, 22), (86, 44, 14), (192, 46, 26)):
        covered = np.maximum(covered, np.clip((r - np.hypot(x - cx, y - cy)) / 2, 0, 1))
    covered = np.maximum(covered, shape([(50, 108), (62, 88), (92, 76), (126, 74), (148, 86), (154, 104), (150, 114), (100, 100)], soft=0.6))
    head = shape(curve([(48, 110), (60, 103), (80, 98), (100, 95.5), (120, 98), (136, 105), (145, 113)]), [(140, 200), (30, 200), (30, 130)], soft=0.4)
    wing = shape(curve([(128, 134), (146, 116.6), (168, 100), (194, 87), (222, 81), (250, 87)]), [(256, 200), (100, 200)], soft=0.4)
    solid = np.maximum(head, wing)
    seen = np.clip((125 - np.hypot(x - 128, y - 128)) / 2, 0, 1) * (1 - np.maximum(covered, np.clip(blur(solid, 2 * SCALE) * 6, 0, 1))).clip(0, 1)
    new = lay(big, ground(big, seen, 9), covered * (1 - solid))
    new = lay(new, rgb(160, 238, 200), shape(curve([(56, 106), (80, 99), (100, 97), (120, 100), (140, 110)]), [(138, 118), (100, 108), (60, 112)], soft=0.5) * head)
    for shaft in ANIME_SHAFTS:
        new = inked_feather(new, shaft)
    # The tuft: one inked cloud, with flat shade under each puff.
    cloud = lambda grow: np.max([np.clip((r + grow - np.hypot(x - cx, y - cy)) * SCALE * 0.7 + 0.5, 0, 1) for cx, cy, r in ANIME_PUFFS], 0)
    whole = cloud(0)
    new = lay(new, INK, cloud(2.6))
    new = lay(new, rgb(160, 184, 190), whole)
    for cx, cy, r in ANIME_PUFFS:
        lit = np.clip((r * 0.93 - np.hypot(x - cx + 1.0, y - cy + 2.2)) * SCALE * 0.7 + 0.5, 0, 1) * whole
        rim = np.clip((r + 0.6 - np.hypot(x - cx, y - cy)) * SCALE * 0.7 + 0.5, 0, 1) * whole
        new = lay(lay(new, rgb(172, 194, 198), rim), rgb(255, 251, 244), lit)
    return mended(painting, new, difference(big, new))
