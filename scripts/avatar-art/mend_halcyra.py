"""Halcyra's avatars: the round golden eyeglass on its eye."""
import numpy as np

from brush import blur, lay, lighten
from mend import SCALE, curve, enlarged, mended, places, ramp, rgb, ribbon, shape, toned


def ring(at, rx: float, ry: float, lean: float) -> np.ndarray:
    t = np.linspace(0, 2 * np.pi, 200)
    c, s = np.cos(np.radians(lean)), np.sin(np.radians(lean))
    a = np.stack([np.cos(t) * rx, np.sin(t) * ry], 1)
    return a @ np.array([[c, s], [-s, c]]) + at


def monocle(picture, at, rx, ry, lean, tail, *, wide, ink, line, sharp):
    x, y = places()
    c, s = np.cos(np.radians(lean)), np.sin(np.radians(lean))
    u, v = ((x - at[0]) * c + (y - at[1]) * s) / rx, (-(x - at[0]) * s + (y - at[1]) * c) / ry
    r = np.hypot(u, v)
    pixel = 1 / min(rx, ry)
    # The glass: a faint cool tint, deeper at its edge, two slanted glints.
    glass = np.clip((1 - r) / pixel + 0.5, 0, 1)
    new = lay(picture, rgb(150, 206, 255), glass * (0.05 + 0.16 * ramp(r, 0.7, 1)))
    slant = u * 0.86 + v * 0.5
    streak = np.maximum(np.clip(0.055 - abs(slant + 0.60), 0, 1) / 0.055, np.clip(0.022 - abs(slant + 0.44), 0, 1) / 0.022)
    streak = blur(np.clip(streak * sharp, 0, 1), 0.35 * SCALE) * glass * ramp(-r, -0.92, -0.80)
    new = lighten(new, (1, 1, 1), streak * 0.42)
    # The rim stands off the face: its shadow falls below it, on glass and skin.
    line_ = ring(at, rx, ry, lean)
    frame, cord = ribbon(line_, (wide, wide), 0.25), ribbon(tail, (wide * 0.62, wide * 0.5), 0.25)
    both = np.maximum(frame, cord)
    new = lay(new, rgb(28, 22, 84), blur(np.roll(both, (int(2.4 * SCALE), 0), (0, 1)), (1.1 if sharp < 3 else 0.5) * SCALE) * 0.42)
    edge = np.maximum(ribbon(line_, (wide + 2 * line,) * 2, 0.3), ribbon(tail, (wide * 0.62 + 2 * line, wide * 0.5 + 2 * line), 0.3))
    new = lay(new, ink, edge)
    gold = toned(v * 0.7 + u * 0.35, [(-1, (255, 236, 160)), (-0.4, (252, 200, 92)), (0.3, (232, 152, 52)), (1, (190, 104, 36))])
    # A round wire: lit on its outer upper side, dark along its inner edge.
    gold = lay(gold, rgb(255, 250, 216), ribbon(ring(at, rx + wide * 0.16, ry + wide * 0.16, lean), (wide * 0.26,) * 2, 0.3) * ramp(-(v + u * 0.4), -0.1, 0.8))
    gold = lay(gold, rgb(150, 76, 28), ribbon(ring(at, rx - wide * 0.34, ry - wide * 0.34, lean), (wide * 0.24,) * 2, 0.3) * 0.6)
    new = lay(new, gold, both)
    where = np.maximum.reduce([glass, edge, blur(np.roll(edge, 2 * SCALE, 0), 1.6 * SCALE) * 1.4]).clip(0, 1)
    return new, where


def soft(painting: np.ndarray, other) -> np.ndarray:
    tail = curve([(113, 163), (106, 170), (104, 179), (108, 187)])
    new, where = monocle(enlarged(painting), (142, 136.5), 38.5, 36.5, 0, tail, wide=4.6, ink=rgb(104, 54, 40), line=0.5, sharp=1.6)
    return mended(painting, new, where)


def anime(painting: np.ndarray, other) -> np.ndarray:
    tail = curve([(147, 153), (154, 160), (156, 169), (152, 177)])
    new, where = monocle(enlarged(painting), (122, 126), 34, 32.5, 0, tail, wide=4.4, ink=rgb(18, 12, 52), line=1.7, sharp=6)
    return mended(painting, new, where)


def gloss(painting: np.ndarray, other) -> np.ndarray:
    """The eyeglass is there already, in pale blue: its rim turns gold. The beak stays in front of it."""
    tail = curve([(200, 157), (208, 161), (211.4, 170), (206.6, 181)])
    new, where = monocle(enlarged(painting), (171.6, 143), 33.4, 33, 0, tail, wide=6, ink=rgb(98, 50, 34), line=0.5, sharp=3)
    beak = shape([(118, 150), (134, 154.4), (147.2, 158), (146.4, 166), (140, 196), (118, 196)], soft=0.3)
    return mended(painting, new, where * (1 - beak))
