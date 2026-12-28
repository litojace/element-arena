"""Prismell's Sun Atrium without its first snail: the raid splash with the snail
taken out, the shafts and the floor behind it carried on from what is painted
beside them. What the mirror ball stands in front of needs no more than that."""
import cv2
import numpy as np

from brush import blur, grid
from patches import filled_in

FLOOR = 598  # where the wall meets the floor
SHELL = (630, 427, 312)  # the old shell, and a little more
SNAIL = [
    (232, 700), (300, 660), (400, 640), (880, 560), (930, 500), (935, 440), (950, 390), (975, 370),
    (905, 300), (905, 265), (960, 255), (985, 310), (1000, 360), (1030, 300), (1025, 262), (1060, 252),
    (1088, 280), (1080, 310), (1060, 325), (1050, 365), (1085, 395), (1105, 450), (1095, 490), (1068, 520),
    (1055, 620), (1020, 690), (1010, 722), (930, 745), (700, 765), (560, 765), (400, 752), (260, 735),
]
# Its shade on the floor, left and right.
SHADES = (
    [(225, 690), (300, 640), (420, 630), (440, 790), (300, 775), (235, 750)],
    [(880, 600), (1062, 600), (1040, 730), (1000, 752), (880, 775)],
)
PIER = 338  # the middle between the left pier and its twin


def over(picture, source, where, soft: float):
    mask = blur(where, soft)[..., None]
    return picture * (1 - mask) + source * mask


def taken(picture, x, y):
    """The picture as seen at other places of it."""
    x, y = (np.broadcast_to(v, picture.shape[:2]).astype(np.float32) for v in (x, y))
    return cv2.remap(picture, x, y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)


def to_and_fro(v, low, high):
    """v brought between low and high, back and forth."""
    span = np.maximum(high - low, 1)
    t = np.mod(v - low, 2 * span)
    return low + np.where(t > span, 2 * span - t, t)


def floor(painting: np.ndarray) -> np.ndarray:
    """The marble where the snail lay, from marble as far away."""
    hole = np.zeros(painting.shape[:2], np.uint8)
    cv2.circle(hole, SHELL[:2], SHELL[2], 1, -1)
    for shape in (SNAIL, *SHADES):
        cv2.fillPoly(hole, [np.array(shape, np.int32)], 1)
    hole = cv2.dilate(hole, np.ones((7, 7), np.uint8))
    x, y = grid(hole.shape)
    # Plain marble only: no rainbow, no crystal, no gold star.
    marble = (
        ((y < 694) & (x > 1040)) | ((y > 775) & (y < 800) & (x < 420))
        | ((y > 860) & (y < 935) & (x > 200) & (x < 640)) | ((y < 660) & (x < 330))
    ) & (y >= FLOOR) & (x > 95) & (x < 1330) & (hole == 0)
    rows = np.s_[560:940]
    out = painting.copy()
    lying = (hole > 0) & (y >= FLOOR)
    out[rows] = filled_in(painting[rows], lying[rows], marble[rows])
    return over(painting, out, cv2.dilate(lying.astype(np.uint8), np.ones((3, 3), np.uint8)), 2)


def wall(painting: np.ndarray) -> np.ndarray:
    """The shafts, piers and windows the snail hid, each from a whole one."""
    x, y = grid(painting.shape[:2])
    shell = np.hypot(x - SHELL[0], y - SHELL[1]) < SHELL[2]
    out = painting
    # The left mirror's beam: the shafts it crossed, from above it.
    top = 192 + (x - 226) * 0.30
    beam = (x > 226) & (x < 440) & (y > top + 6) & (y < 275 + (x - 226) * 0.36)
    out = over(out, taken(out, x, to_and_fro(2 * top - y, 150, top)), beam, 3)
    # The left pier again beside itself, as in a mirror.
    twin = (x > PIER - 3) & (x < 436) & (y > 150 - (x - PIER) * 0.1) & (y < 600) & shell
    out = over(out, taken(out, 2 * PIER - x, y), twin, 2)
    # Behind the ball: clean shafts, straight down.
    shafts = (x >= 436) & (x < 800) & (y > 112) & (y < FLOOR) & shell & ~((x < 470) & (y < 190))
    clean = np.where((x > 588) & (x < 735), x - 112, np.where(x < 470, x + 66, x))
    out = over(out, taken(painting, clean, to_and_fro(224 - y, 30, 112)), shafts, 2)
    # The window over it stands on a gold ledge: the foot of a pier.
    ledge = (x > 582) & (x < 742) & (y > 113) & (y < 137)
    out = over(out, taken(painting, to_and_fro(x, 262, 322), y + 333), ledge, 1)
    under = np.clip(1 - np.abs(y - 143) / 9, 0, 1) * ((x > 582) & (x < 742) & (y > 136))
    out = out * (1 - 0.38 * blur(under, 2)[..., None])
    # Between the stalks: the shafts beside them.
    feeler = (y > 245) & (y < 420) & (x > 905)
    between = (x > 800) & (x < 990) & (y > 150) & (y < FLOOR) & (shell | feeler)
    beside = np.where(x < 888, x + 84, np.where(x > 972, x - 72, x))
    out = over(out, taken(painting, beside, to_and_fro(y, 130, 235)), between, 3)
    # Right: the far windows, then the pier's own shaft and foot.
    far = (x > 925) & (x < 1066) & (y > 250) & (y < FLOOR) & ~((x < 990) & (y < 415))
    out = over(out, taken(painting, x + 170, y), far, 4)
    pier = (x > 1056) & (x < 1112)
    out = over(out, taken(painting, x, to_and_fro(y, 150, 243)), pier & (y > 246) & (y < 548), 2)
    return over(out, taken(painting, np.maximum(2222 - x, 1112), y), pier & (y >= 540) & (y < FLOOR), 1.5)


def emptied(painting: np.ndarray) -> np.ndarray:
    """The atrium with nobody in it. Colors are 0 to 255."""
    painting = painting.astype(np.float32)
    _, y = grid(painting.shape[:2])
    lower = np.clip((y - FLOOR + 4) / 8, 0, 1)[..., None]
    return (wall(painting) * (1 - lower) + floor(painting) * lower).clip(0, 255)
