"""Lumoth's avatar: feathered antennae with one bead each, and a fluffy tuft."""
import numpy as np

from brush import blur, lay, lighten
from mend import SCALE, curve, enlarged, ground, mended, places, ramp, rgb, ribbon, shape, toned

MIDDLE = 272  # Left x + right x of the two antennae.
SHAFT = [(120, 97), (113, 75), (104, 56), (92, 41), (76, 32)]
PUFFS = [(131, 88, 11), (145, 90, 12), (121, 95, 11), (154, 99, 10), (116, 107, 9), (138, 100, 14), (157, 110, 8), (126, 111, 12), (146, 113, 12), (135, 118, 8)]


def feather(picture: np.ndarray, side: int) -> np.ndarray:
    """One antenna: barbs on both sides of a shaft, and a glowing bead at its tip."""
    place = (lambda p: p) if side < 0 else (lambda p: p * (-1, 1) + (MIDDLE, 0))
    shaft = curve(SHAFT, 40)
    count = len(shaft)
    for i, k in enumerate(np.linspace(0.20, 0.93, 11)):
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
    picture = lighten(picture, rgb(255, 226, 90), np.exp(-((r / 8.5) ** 2)) * 0.6)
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
    changed = np.abs(new - big).max(2)
    return mended(painting, new, blur(np.clip(changed * 40, 0, 1), 0.4 * SCALE))
