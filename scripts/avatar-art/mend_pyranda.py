"""Pyranda's avatars: the studded collar becomes the plain bag strap, and the
tail burns gold at its tip. The flames are the painters' own, from Cindrake's
tail in the avatar of the same set."""
import cv2
import numpy as np

from brush import blur, grid, lay, lighten
from mend import BIG, SCALE, curve, enlarged, fur, mended, places, ramp, rgb, ribbon, shape, toned


def flame(source: np.ndarray, outline: np.ndarray, base, to, size: float, turn: float, fade: float):
    """A painted flame cut out along `outline`, its base point moved to `to`."""
    inside = shape(outline, soft=0.4)
    _, y = grid(BIG)
    inside = inside * (1 - ramp(y / SCALE, base[1] - fade, base[1]))
    move = cv2.getRotationMatrix2D((base[0] * SCALE, base[1] * SCALE), turn, size)
    move[:, 2] += (np.array(to) - base) * SCALE
    warp = lambda a: cv2.warpAffine(a.astype(np.float32), move, BIG, flags=cv2.INTER_AREA)
    alpha = warp(inside)
    return warp(enlarged(source) * inside[..., None]) / np.maximum(alpha, 1e-3)[..., None], alpha


def gilded(picture: np.ndarray, cream: np.ndarray, inside: np.ndarray, stops) -> np.ndarray:
    """Cream fur turned gold, its own light and hairs kept. Where cream meets
    rust, inside the tail, the two mixed to a mauve: that goes warm too."""
    warm = picture.copy()
    warm[..., 2] = np.minimum(warm[..., 2], 0.36 * warm[..., 1] + 0.04)
    near = blur(cv2.dilate(cream.astype(np.float32), np.ones((13, 13), np.uint8)), 3) * inside
    return lay(lay(picture, warm, near), toned(picture.mean(2), stops), cream)


def soft(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    x, y = places()
    new = big.copy()

    # The body under the old collar: cream chest, rust shoulder.
    back = curve([(157, 195), (165.5, 204), (171, 213), (174, 221.5), (176.5, 229)])
    arm = curve([(97, 252), (99.5, 238), (107, 225.5), (118, 216.5), (132, 211.5), (146, 210)])
    chest = curve([(75, 194), (67, 202), (60, 212), (56.5, 219), (59, 226), (62, 236), (66, 250)])
    # Down to where the arm lies clear of the shadow the collar threw on it.
    clear = curve([(97, 256), (103, 243), (113, 232), (128, 225), (146, 223), (163, 226), (176.5, 231)])
    body = shape(chest[::-1], [(75, 194), (157, 195)], back, clear[::-1], [(66, 256)])
    below = ramp(blur(shape(clear, [(256, 234), (256, 256)]), 3.2 * SCALE), 0.02, 0.5)
    body = body * (1 - below)
    down = ramp(y, 193, 219)
    rust = toned(down, [(0, (58, 22, 16)), (0.35, (98, 39, 22)), (0.7, (138, 57, 30)), (1, (146, 60, 32))])
    rust = lay(rust, (0.33, 0.12, 0.08), ramp(x, 145, 176) * 0.5)
    cream = toned(ramp(y, 193, 206), [(0, (150, 96, 70)), (0.5, (214, 168, 132)), (1, (236, 196, 160))])
    cream = lay(cream, (0.72, 0.45, 0.33), ramp(y, 214, 246) * 0.7)
    line = curve([(105, 193), (96, 203), (88, 215), (82, 229), (79, 243), (78, 256)])
    front = shape([(40, 190)], line, [(40, 256)], soft=1.0)
    skin = lay(rust, cream, front)
    skin = fur(skin, body * (1 - front), lambda a, b: (0.35, 1), 3, 36, length=(2.5, 5), light=(0.80, 0.40, 0.22), dark=(0.27, 0.09, 0.06), strength=0.42)
    skin = fur(skin, body * front, lambda a, b: (-0.2, 1), 5, 34, length=(3, 6), light=(1, 0.87, 0.74), dark=(0.66, 0.42, 0.31), strength=0.3)
    # The arm is rounder than the body: a crease at its front, gone at the top.
    fold = 1 - ramp(x, 104, 142)
    skin = lay(skin, (0.38, 0.14, 0.08), shape(curve([(97, 252), (92, 238), (96, 222), (110, 212), (126, 208)]), arm[::-1], soft=2.2) * fold * 0.6)
    skin = lay(skin, (0.15, 0.05, 0.04), blur(ribbon(arm, (5, 4, 3, 1)), 1.3 * SCALE) * fold * 0.75)
    # A few bright strokes on the shoulder, like those of the arm below it.
    for x0, y0, long, bright in ((112, 207, 5, 0.4), (121, 202, 4, 0.35), (129, 209, 5.5, 0.6), (138, 204, 4.5, 0.5), (147, 210, 5.5, 0.7), (154, 203, 4, 0.45), (141, 215, 4.5, 0.6), (160, 212, 5, 0.6), (119, 213, 4, 0.4), (151, 218, 4, 0.5)):
        root = np.array([x0, y0], float)
        stroke = curve([root, root + (long * 0.22, long * 0.5), root + (long * 0.5, long)], 8)
        skin = lay(skin, (0.30, 0.10, 0.06), ribbon(stroke + (0.8, 0.5), (0.4, 1.3, 0.2), 0.4) * bright * 0.6)
        skin = lay(skin, (0.93, 0.50, 0.26), ribbon(stroke, (0.4, 1.5, 0.2), 0.35) * bright)
    new = lay(new, skin, body)
    # The rim light the back had.
    new = lay(new, (0.74, 0.45, 0.46), ribbon(back - (0.9, 0), (0.5, 1.4, 1.8, 1.9), 0.5) * 0.75)

    # The strap: thin, plain leather, over the shoulder and down the chest.
    new = lay(new, (0.18, 0.06, 0.05), blur(ribbon(line + (1.8, 1.4), (9, 11)), 1.4 * SCALE) * body * 0.7)
    strap = ribbon(line, (7.0, 8.2, 9.0), 0.4) * body
    leather = toned(ramp(y, 194, 220), [(0, (66, 35, 24)), (0.5, (118, 74, 46)), (1, (138, 90, 57))])
    leather = lay(leather, (0.86, 0.62, 0.41), ribbon(line - (1.9, 0.7), (0.6, 1.5, 1.6), 0.5) * ramp(y, 197, 212) * 0.75)
    leather = lay(leather, (0.28, 0.14, 0.09), ribbon(line + (2.4, 0.8), (1.6, 2.0), 0.6) * 0.7)
    for side in (-1, 1):
        rim = ribbon(line + np.array((3.6, 1.2)) * side, (1.2, 1.3), 0.3)
        leather = lay(leather, (0.20, 0.08, 0.06), rim * 0.9)
    new = lay(new, leather, strap)

    # The tail's end: gold, and burning.
    tail = shape(curve([(190, 178), (200, 165), (214, 157), (230, 153), (246, 156), (256, 166)]), [(256, 206), (240, 194)], curve([(240, 192), (234, 180), (222, 172), (210, 171), (190, 178)]), soft=0.2)
    pale = ramp(big[..., 2], 0.30, 0.48) * tail * ramp(x, 196, 214)
    new = gilded(new, pale, tail, [(0.35, (186, 80, 20)), (0.62, (226, 124, 28)), (0.80, (247, 170, 42)), (0.92, (255, 206, 78)), (1, (255, 238, 150))])
    outline = np.vstack([
        curve([(231, 115), (234, 124), (231, 136), (222, 145), (215.5, 152)]),
        curve([(215.5, 152), (214.5, 147), (216, 142), (208, 151), (201, 162), (200.5, 175), (207, 186), (213, 191)]),
        curve([(213, 191), (226, 191), (238, 186), (245, 174), (245, 160), (246, 146), (242, 130), (231, 115)]),
    ])
    glow = np.exp(-(((x - 232) / 26) ** 2 + ((y - 141) / 26) ** 2))
    behind = np.clip(1 - ramp(208 - x, -4, 3), 0, 1)
    new = lighten(new, (1.0, 0.55, 0.14), glow * 0.5 * behind)
    fire, there = flame(other(2), outline, (221, 189), (229, 161), 0.60, -4, 10)
    new = lay(new, fire, there)

    where = np.maximum.reduce([body, pale, there, (glow > 0.02) * glow * 4 * behind]).clip(0, 1)
    return mended(painting, new, where)


def anime(painting: np.ndarray, other) -> np.ndarray:
    big = enlarged(painting)
    x, y = places()
    new = big.copy()
    ink = np.array((48, 14, 20)) / 255

    # The body under the old collar and vest, in flat tones: rust, and cream
    # in front of the strap.
    top = curve([(107.5, 198), (113, 194), (125, 189.5), (145, 187), (166, 187.5), (188, 192)])
    front = curve([(188, 192), (200, 196.5), (209, 204.5), (213, 213), (218, 221), (226, 232)])
    clear = curve([(111, 236), (115, 229), (121, 223.5), (129, 221), (140, 220), (150, 221), (158.5, 226)])
    tail_side = curve([(113, 236), (111.6, 224), (111.2, 214), (109.8, 205), (107.5, 198)])
    fold = curve([(154, 258), (157, 246), (160.5, 234), (160, 224), (154, 217)])
    body = shape(top, front, [(226, 260), (154, 260)], fold[:-24], clear[::-1], tail_side, soft=0.3)
    line = curve([(166, 184), (177, 194), (187, 207), (193, 222), (195, 238), (195, 256)])
    rust = np.broadcast_to(np.array((200, 76, 38)) / 255, big.shape)
    side = shape(fold[:-20], curve([(159, 221), (160, 213), (166, 206), (177, 202)]), [(260, 180), (260, 260)], soft=0.4)
    rust = lay(rust, np.array((152, 50, 32)) / 255, side)
    # The head's shadow, its lower edge in tufts as the painting's shadows are.
    under = np.vstack([
        curve([(100, 208), (112, 203.5), (123, 200)]), curve([(123, 200), (121.5, 204), (118, 208)], 8), curve([(118, 208), (126, 204), (131, 198.5)], 8),
        curve([(131, 198.5), (146, 197), (158, 198.5)]), curve([(158, 198.5), (158, 203), (155.5, 208)], 8), curve([(155.5, 208), (163, 204.5), (167, 200)], 8),
        [(180, 206), (192, 212), (192, 180), (100, 180)],
    ])
    rust = lay(rust, np.array((110, 32, 26)) / 255, shape(under))
    ahead = shape(line, [(260, 256), (260, 180)], soft=0.3)
    cream = np.broadcast_to(np.array((254, 228, 200)) / 255, big.shape)
    cream = lay(cream, np.array((208, 150, 126)) / 255, shape(curve([(170, 188), (184, 203), (197, 206), (207, 205), (216, 204)]), [(216, 180), (170, 180)]))
    cream = lay(cream, np.array((224, 172, 144)) / 255, shape(curve([(190, 200), (199, 216), (203, 232), (203, 256)]), [(180, 256), (180, 200)]))
    skin = lay(rust, cream, ahead)
    # A light tuft on the shoulder, the arm's highlight carried up.
    tuft = [(117.5, 226), (121, 218), (127, 211.5), (136, 206.5), (133, 211), (141, 209.5), (135.5, 216), (138, 217), (132, 226)]
    skin = lay(skin, np.array((250, 124, 72)) / 255, shape(tuft) * 0.9)
    new = lay(new, skin, body)
    new = lay(new, ink, ribbon(fold, (2.6, 2.8, 2.4, 0.3), 0.3))

    # The strap: thin, plain leather.
    strap = ribbon(line, (9.4, 9.8, 10.4), 0.25) * body
    leather = np.broadcast_to(np.array((158, 98, 58)) / 255, big.shape)
    leather = lay(leather, np.array((104, 58, 38)) / 255, np.maximum(ribbon(line - (2.8, -1.0), (3.6, 4.0)), 1 - ramp(y, 197, 200)))
    leather = lay(leather, np.array((212, 148, 96)) / 255, ribbon(line[40:100] + (1.9, -0.8), (0.3, 1.7, 1.4, 0.3)))
    for edge in (-1, 1):
        leather = lay(leather, ink, ribbon(line + np.array((4.0, -1.5)) * edge, (2.0, 2.0), 0.25))
    new = lay(new, leather, strap)
    # Its outline, where the collar's was.
    new = lay(new, ink, ribbon(np.vstack([top[:-1], front]), (2.6, 3.0, 3.0, 2.6, 2.6), 0.3))

    # The tail's end: gold, and burning.
    tail = shape(curve([(0, 146), (14, 142), (28, 139), (46, 141), (62, 149), (76, 160)]), [(84, 172), (60, 176), (46, 182), (24, 196), (0, 196)], soft=0.2)
    pale = ramp(big[..., 2], 0.24, 0.36) * tail * (1 - ramp(x, 46, 92))
    new = gilded(new, pale, tail, [(0.35, (222, 92, 28)), (0.70, (246, 150, 36)), (0.86, (253, 184, 50)), (0.98, (255, 226, 92))])
    cut = curve([(243, 158), (242.5, 170), (240, 181), (234, 191), (224, 198), (212, 200), (202, 206)])
    outline = np.vstack([
        curve([(224.5, 119.5), (230, 129), (229, 140), (221, 148), (212, 154), (205.5, 165)]),
        curve([(205.5, 165), (204.5, 158), (209.5, 145.5), (201, 152), (193.5, 163), (189.5, 177), (189.5, 191), (194, 201), (202, 206)]),
        cut[::-1],
        curve([(243, 158), (245.5, 150), (241, 138), (234, 128), (224.5, 119.5)]),
    ])
    source = enlarged(other(28))
    source = lay(source, np.array((255, 152, 36)) / 255, ribbon(cut, (0.5, 7, 7, 7, 6), 0.4))
    source = lay(source, np.array((172, 44, 26)) / 255, ribbon(cut, (3.2, 3.2), 0.3))
    fire, there = flame(cv2.resize(source, (256, 256), interpolation=cv2.INTER_AREA), outline, (215, 203), (19, 146), 0.52, 4, 0.01)
    new = lay(new, fire, there)

    where = np.maximum.reduce([body, ribbon(fold, (4, 4, 4, 1)), ribbon(np.vstack([top[:-1], front]), (3.4, 3.4)), pale, there]).clip(0, 1)
    return mended(painting, new, where)


def gloss(painting: np.ndarray, other) -> np.ndarray:
    """The studded collar goes, and a thin strap runs where it lay."""
    big = enlarged(painting)
    x, y = places()
    ink = rgb(66, 22, 14)
    collar = shape(curve([(24, 203), (36, 187.5), (48, 175.5), (57, 169.6)]), curve([(57, 169.6), (66, 173.6), (76, 178)]), curve([(66, 178.4), (54, 184), (45, 195), (36.5, 217)]), soft=0.7)
    fur_color = toned((x - 24) * 0.5 + (y - 168), [(4, (112, 36, 24)), (14, (164, 50, 32)), (26, (188, 62, 38)), (48, (168, 52, 34))])
    new = lay(big, fur_color, collar)
    line = curve([(31, 221), (38, 205), (48, 190), (59, 180), (72, 175)])
    strap = ribbon(line, (6.4, 6, 5.2), 0.3)
    new = lay(new, ink, ribbon(line, (9.6, 9, 7.8), 0.3))
    new = lay(new, toned(x, [(28, (134, 84, 48)), (48, (150, 96, 56)), (64, (98, 56, 36))]), strap)
    new = lay(new, rgb(196, 140, 86), ribbon(line - (1.5, 1.1), (1.3, 1.1, 0.3), 0.4) * 0.8)
    return mended(painting, new, np.maximum(collar, ribbon(line, (9.6, 9, 7.8), 0.3) * shape([(20, 230), (20, 160), (57, 166), (76, 177), (72, 186), (40, 230)], soft=0.4)))
