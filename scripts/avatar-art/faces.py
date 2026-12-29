"""Faces the rig hasn't got: drawn on a champion's cutout, in its pixels (paint.py)."""
import cv2
import numpy as np

from brush import blur, disc, filled, grid, lay
from recipe import Body, Layer


def on_part(layers: list[Layer], part: str, change) -> list[Layer]:
    return [(n, *change(c, a)) if n == part else (n, c, a) for n, c, a in layers]


def wiped(color: np.ndarray, x: float, y: float, rx: float, ry: float) -> np.ndarray:
    """The skin without what is drawn on it there."""
    gx, gy = grid(color.shape[:2])
    spot = (np.hypot((gx - x) / rx, (gy - y) / ry) < 1).astype(np.uint8)
    skin = cv2.inpaint((color * 255).astype(np.uint8), spot, 5, cv2.INPAINT_TELEA)
    return lay(color, skin.astype(np.float32) / 255, blur(spot, 1.2))


def stroke(shape: tuple[int, int], points, width: float) -> np.ndarray:
    """A round-ended line through the points of a curve."""
    big = np.zeros((shape[0] * 4, shape[1] * 4), np.uint8)
    line = np.round(np.array(points) * 4).astype(np.int32)
    cv2.polylines(big, [line], False, 255, round(width * 4), cv2.LINE_AA)
    for end in (line[0], line[-1]):
        cv2.circle(big, tuple(int(v) for v in end), round(width * 2), 255, -1)
    return cv2.resize(big, shape[::-1], interpolation=cv2.INTER_AREA) / 255


def curve(a, b, c, steps: int = 30) -> np.ndarray:
    """From a to c, pulled toward b."""
    t = np.linspace(0, 1, steps)[:, None]
    a, b, c = (np.array(p, float) for p in (a, b, c))
    return a * (1 - t) ** 2 + 2 * b * t * (1 - t) + c * t**2


def laughing(layers: list[Layer], body: Body) -> list[Layer]:
    """Glacelle's closed smile opened wide (its cheering pose leans 8 degrees)."""

    def mouth(color, alpha):
        shape = color.shape[:2]
        color = wiped(color, 174, 316, 30, 16)
        turn = cv2.getRotationMatrix2D((174, 312), -8, 1)
        bowl = np.concatenate([curve((143, 304), (174, 312), (205, 304)), curve((205, 304), (204, 346), (174, 347)), curve((174, 347), (144, 346), (143, 304))])
        bowl = bowl @ turn[:, :2].T + turn[:, 2]
        middle = bowl.mean(0)
        inside = filled(shape, middle + (bowl - middle) * 0.82)
        color = lay(color, body.ink, filled(shape, bowl))
        color = lay(color, (0.52, 0.12, 0.24), inside)
        return lay(color, (1.0, 0.52, 0.56), disc(shape, (172, 348, 17)) * inside), alpha

    return on_part(layers, "head", mouth)


def scheming(layers: list[Layer], body: Body) -> list[Layer]:
    """Cindrake's low brows, half-shut eyes and a grin up on one side."""

    def eyes(color, alpha):
        shape = alpha.shape
        # Its thin brows go; heavy ones lie on the eyes, low toward the nose.
        gx, gy = grid(shape)
        alpha = alpha * np.clip((gy - 279) / 2, 0, 1)
        for side in (-1, 1):
            at = lambda x, y: (201 + side * x, y)
            lid = [at(16, 252), at(16, 319), at(70, 304), at(128, 286), at(128, 252)]
            alpha = alpha * (1 - filled(shape, np.array(lid, float)))
            brow = np.concatenate([
                curve(at(24, 312), at(74, 296), at(126, 268)),
                curve(at(126, 268), at(74, 268), at(30, 287)),
                curve(at(30, 287), at(16, 297), at(24, 312)),
            ])
            mark = filled(shape, brow)
            color = lay(color, (0.20, 0.07, 0.08), mark)
            alpha = np.maximum(alpha, mark)
        return color, alpha

    def mouth(color, alpha):
        shape = alpha.shape
        color = wiped(color, 201, 371, 56, 20)
        grin = curve((158, 362), (202, 394), (235, 359))
        color = lay(color, body.ink, stroke(shape, grin, 6))
        color = lay(color, body.ink, stroke(shape, curve((228, 353), (238, 355), (242, 364)), 5))
        fang = np.array([(177, 373), (196, 377), (186, 393)], float)
        color = lay(color, body.ink, filled(shape, fang.mean(0) + (fang - fang.mean(0)) * 1.5))
        return lay(color, (1, 1, 1), filled(shape, fang)), alpha

    return on_part(on_part(layers, "eyes", eyes), "head", mouth)


def drained(layers: list[Layer], _body: Body) -> list[Layer]:
    """Inkpurr's tail without its falling ink, trimmed to what is left: held up
    and turned this far, its drops would fall sideways."""

    def tail(color, alpha):
        gold = ((alpha > 0.9) & (color[..., 0] > 0.8) & (color[..., 2] < 0.7)).astype(np.uint8)
        (x, y), _ = cv2.minEnclosingCircle(cv2.findNonZero(gold))
        # The moon with its outline, which is the picture's top edge; past it, only the tail is large.
        gx, gy = grid(alpha.shape)
        past = np.hypot(gx - x, gy - y) > y + 0.5
        _, parts, sizes, _ = cv2.connectedComponentsWithStats((past & (alpha > 0.02)).astype(np.uint8))
        largest = 1 + int(np.argmax(sizes[1:, cv2.CC_STAT_AREA]))
        alpha = alpha * (~past | (parts == largest))
        left, top, wide, high = cv2.boundingRect((alpha > 0.02).astype(np.uint8))
        return color[top : top + high, left : left + wide], alpha[top : top + high, left : left + wide]

    return on_part(layers, "whole", tail)
