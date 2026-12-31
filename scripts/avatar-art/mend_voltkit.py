"""Voltkit's avatars: the triangle pendant becomes the scarf's point with the
bolt on it."""
import numpy as np

from brush import blur, lay
from mend import SCALE, curve, enlarged, mended, places, ramp, rgb, ribbon, shape, toned

BOLT = np.array([(0.16, -0.5), (-0.34, 0.06), (-0.04, 0.06), (-0.18, 0.5), (0.34, -0.10), (0.04, -0.10)])


def bolt(picture, at, size: float, lean: float, *, ink, line: float, stops):
    turn = np.radians(lean)
    points = BOLT * size @ np.array([[np.cos(turn), np.sin(turn)], [-np.sin(turn), np.cos(turn)]]) + at
    middle = points.mean(0)
    x, y = places()
    edge = blur(shape(points, soft=0.1), line * 0.62 * SCALE)
    picture = lay(picture, ink, np.clip(edge * 3.2, 0, 1))
    return lay(picture, toned((y - middle[1]) / size, stops), shape(points, soft=0.2))


def soft(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    x, y = places()
    # The suit where the pendant's lower corners were.
    suit = toned(np.hypot((x - 133) / 1.4, y - 236), [(0, (238, 186, 92)), (10, (228, 168, 74)), (18, (206, 142, 58)), (26, (186, 122, 48))])
    under = shape([(114, 229), (152, 229), (153, 256), (113, 256)], soft=1.6)
    new = lay(big, suit, under)
    # The scarf, whole again across the pendant's loop.
    left, right = big[:, int(123 * SCALE)], big[:, int(143 * SCALE)]
    t = ramp(x, 123, 143)[..., None]
    band = shape(curve([(123, 212), (133, 212.5), (143, 212)]), curve([(143, 229), (133, 230), (123, 229)]), soft=0.8)
    new = lay(new, left[:, None] * (1 - t) + right[:, None] * t, band)
    # Its point, hanging from under the band.
    top = curve([(113, 226.5), (123, 229), (133, 230), (143, 229), (153, 226.5)])
    point = shape(top, curve([(153, 226.5), (145, 238), (133, 251)]), curve([(133, 251), (121, 238), (113, 226.5)]), soft=0.4)
    new = lay(new, rgb(120, 70, 26), blur(np.roll(point, (2 * SCALE, SCALE), (0, 1)), 1.6 * SCALE) * 0.55 * (1 - band))
    cloth = toned(y, [(228, (24, 98, 112)), (232, (40, 142, 154)), (240, (58, 172, 180)), (251, (44, 146, 158))])
    cloth = lay(cloth, rgb(140, 224, 222), ribbon(curve([(117, 231), (123.5, 239), (133, 249)]), (0.6, 1.5, 0.6), 0.5) * 0.7)
    cloth = lay(cloth, rgb(20, 86, 104), ramp(x + (y - 230) * 0.5, 140, 158) * 0.5)
    new = lay(new, cloth, point * (1 - shape(top + (0, -0.6), [(153, 200), (113, 200)], soft=0.4)))
    new = bolt(new, (133, 238), 15.5, 0, ink=rgb(122, 72, 18), line=1.2, stops=[(-0.5, (255, 246, 168)), (0, (255, 214, 70)), (0.5, (240, 160, 34))])
    return mended(painting, new, np.maximum.reduce([under, band, blur(point, SCALE)]))


def anime(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    ink = rgb(16, 18, 30)
    # Only where the pendant and its outline were is painted anew.
    pendant = shape([(67, 200.5), (69.8, 203.5), (80.5, 240), (77, 244), (46, 244), (46, 231)], soft=0.4)
    under = pendant * shape([(44, 216), (72, 219), (84, 219), (84, 246), (44, 246)], soft=0.4)
    new = lay(big, rgb(196, 134, 80), under)
    # The scarf, whole again where the pendant crossed it.
    cloth = shape([(62, 205.5), (68, 203.4), (75, 201), (79, 221)], curve([(79, 221), (70, 222.5), (60, 222), (54, 219)]), [(54, 212), (62, 205.5)], soft=0.4) * pendant
    new = lay(new, rgb(16, 216, 224), cloth)
    fold = curve([(61, 212.6), (66, 211.6), (72, 209.5), (80, 207.3)])
    under_edge = ribbon(curve([(54, 217), (62, 219.6), (70, 219.4), (80, 217)]), (3.4, 3.4), 0.8)
    new = lay(new, rgb(8, 158, 184), under_edge * cloth * 0.35)
    new = lay(new, rgb(190, 250, 252), ribbon(curve([(63.5, 205.6), (69, 203.6), (76, 201)]), (0.5, 1.4, 1.6), 0.3) * pendant)
    new = lay(new, ink, ribbon(fold, (0.8, 1.2, 1.2), 0.3) * 0.85 * pendant)
    # The wrap's near edge, over the knot behind it.
    wrap = curve([(66, 203.6), (61.4, 207.6), (57.6, 213), (54.6, 218.6)])
    new = lay(new, rgb(0, 120, 146), ribbon(wrap - (1.6, 0.4), (1, 2.6, 3), 0.5) * 0.7)
    new = lay(new, ink, ribbon(wrap, (1.2, 1.9, 2.2), 0.3))
    # Its point, hanging from under it.
    top = curve([(52.5, 218), (60, 221.2), (68, 221.4), (75, 220.2), (82, 218.4), (88, 216.6)])
    down = [(88, 216.6), (81, 232), (72, 246)]
    front = [(72, 246), (60, 233), (52.5, 218)]
    point = shape(top, down, front, soft=0.25)
    flag = np.broadcast_to(rgb(0, 206, 214), big.shape)
    flag = lay(flag, rgb(0, 134, 154), shape(top, top[::-1] + (0, 4.2), soft=0.3))
    flag = lay(flag, rgb(0, 156, 174), shape([(88, 218), (72, 248), (70, 240), (81, 219)], soft=0.3))
    new = lay(new, flag, point)
    edges = np.maximum.reduce([ribbon(top, (2.4, 2.4), 0.3), ribbon(np.array(down, float), (2.4, 2.4), 0.3), ribbon(np.array(front, float), (2.4, 2.4), 0.3)])
    new = lay(new, ink, edges)
    new = bolt(new, (69.5, 230.5), 13, -8, ink=ink, line=1.7, stops=[(-0.5, (255, 244, 140)), (0, (255, 220, 56)), (0.5, (250, 176, 30))])
    creases = ribbon(wrap - (0.8, 0.2), (3, 4.6, 5), 0.3)
    return mended(painting, new, np.maximum.reduce([under, cloth, point, edges, creases]))


def gloss(painting: np.ndarray, other) -> np.ndarray:
    """The bolt is there already: its cyan turns gold, its light kept."""
    big = enlarged(painting)
    inside = shape([(107.4, 200), (118.4, 199.6), (115.2, 208), (124.6, 207.8), (118.4, 215.6), (128.6, 218.8), (101.6, 232.8), (108.4, 218.4), (99.6, 217.6)], soft=0.4)
    cyan = ramp(np.maximum(big[..., 1], big[..., 2]) - big[..., 0], -0.04, 0.06) * ramp(big.max(2), 0.28, 0.45) * inside
    gold = toned(big[..., 0] + big[..., 1] * 0.4, [(0.1, (236, 150, 30)), (0.45, (250, 186, 48)), (0.8, (255, 216, 84)), (1.2, (255, 246, 184))])
    return mended(painting, lay(big, gold, cyan), inside)
