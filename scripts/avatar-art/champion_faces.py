"""The faces of the library's champions (champions.py), in their cutouts' pixels."""
import cv2
import numpy as np

from brush import blur, disc, filled, grid, lay
from faces import curve, on_part, stroke, wiped
from form import moved
from recipe import Body, Layer
from turn import Ball, turned


# Mossloth from the front: its eyes, and where its raised brows end.
EYES_X, BROWS_END = (116, 258), 196
NOSE = (187, 288, 27, 20)
STEM_INK, STEM_GREEN = (0.17, 0.12, 0.06), (0.52, 0.72, 0.30)
UNDER_BRANCH = 408  # where the branch it hangs from hides its paws
# Round the flame at the tip of Pyranda's tail, side on.
FLAME = np.array([(383, 232), (405, 262), (402, 300), (388, 317), (373, 320), (356, 316), (342, 300), (344, 268)], float)


def bowl(color: np.ndarray, body: Body, corner, low: float, other, dip: float = 8, line: float = 6) -> np.ndarray:
    """A mouth open in a laugh, between its two corners, `low` deep: no teeth."""
    shape = color.shape[:2]
    (x0, y0), (x1, y1) = corner, other
    mid, deep = (x0 + x1) / 2, (y0 + y1) / 2 + low
    rim = np.concatenate([
        curve(corner, (mid, (y0 + y1) / 2 + dip * 2), other),
        curve(other, (x1 - 0.02 * (x1 - x0), deep), (mid, deep)),
        curve((mid, deep), (x0 + 0.02 * (x1 - x0), deep), corner),
    ])
    hole = filled(shape, rim)
    color = lay(color, body.ink, np.maximum(hole, stroke(shape, np.concatenate([rim, rim[:1]]), line)))
    inside = filled(shape, rim.mean(0) + (rim - rim.mean(0)) * 0.94)
    color = lay(color, (0.50, 0.09, 0.22), inside)
    tongue = disc(shape, (mid + 2, deep + low * 0.10, low * 0.62), 1.5) * inside
    color = lay(color, (0.98, 0.46, 0.52), tongue)
    return lay(color, (1.0, 0.70, 0.72), blur(disc(shape, (mid - low * 0.12, deep - low * 0.30, low * 0.16)), 2) * tongue)


def oval(shape: tuple[int, int], spot: tuple[float, float, float, float], within: float) -> np.ndarray:
    """An oval (its middle, half width and half height), drawn in by `within`."""
    x, y = grid(shape)
    rx, ry = spot[2] - within, spot[3] - within
    return np.clip((1 - np.hypot((x - spot[0]) / rx, (y - spot[1]) / ry)) * min(rx, ry) + 0.5, 0, 1)


def smile(color: np.ndarray, body: Body, a, low, b, width: float = 5.5) -> np.ndarray:
    return lay(color, body.ink, stroke(color.shape[:2], curve(a, low, b), width))


def calm_smile(layers: list[Layer], body: Body) -> list[Layer]:
    """Pyranda without a worry: no drop of sweat, a small smile."""

    def head(color, alpha):
        color = wiped(color, 263, 181, 32, 38)
        color = wiped(color, 58, 303, 30, 12)
        return smile(color, body, (38, 298), (62, 317), (86, 297)), alpha

    return on_part(with_flame(layers), "head", head)


def with_flame(layers: list[Layer]) -> list[Layer]:
    """The flame on Pyranda's tail as a part of its own, which shines, and the
    tail without the glow round it, which its painter sets."""

    def split(color, alpha):
        solid = np.clip((alpha - 0.75) / 0.2, 0, 1)
        flame = blur(filled(alpha.shape, FLAME), 0.6)
        return ("tail", color, solid * (1 - flame)), ("flame", color, solid * flame)

    (_, color, alpha), *rest = layers
    return [*split(color, alpha), *rest]


def sun_laugh(layers: list[Layer], body: Body) -> list[Layer]:
    """Tidefin laughing up at the sun: its face turned up, then a laugh on it."""
    plain = on_part(layers, "head", lambda color, alpha: (wiped(color, 229, 246, 46, 18), alpha))
    up = turned(plain, Ball(229, 178, 150, 118), 0, 30, ("head", "flame"))

    def laugh(color, alpha):
        color = wiped(color, 229, 211, 42, 20)  # the muzzle's edge over the lip
        return bowl(color, body, (190, 208), 62, (268, 208), dip=5), alpha

    return on_part(nudged(up, ("eyes",), -23), "head", laugh)


def nudged(layers: list[Layer], parts: tuple[str, ...], down: float) -> list[Layer]:
    """These parts of the cutout moved down, or up."""
    return [(n, moved(c, 0, down), moved(a, 0, down)) if n in parts else (n, c, a) for n, c, a in layers]


def short_sprout(color: np.ndarray, alpha: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """The sprout on Mossloth's crown smaller, so it hangs whole in the round frame."""
    x, y = grid(alpha.shape)
    foot, share, small = (190, 79), 0.48, 0.34
    above = y < foot[1]
    # Its big leaf again, smaller and turned the other way, for the small one.
    side = np.where(x < foot[0], -small, share)
    back = (
        np.where(above, foot[0] + (x - foot[0]) / side, x),
        np.where(above, foot[1] + (y - foot[1]) / np.abs(side), y),
    )
    move = lambda art: cv2.remap(art, *(b.astype(np.float32) for b in back), cv2.INTER_LINEAR)
    # The moss is as wide as it was: only the leaves over it shrink, on a new stem.
    moss = np.clip(y - foot[1] - 7, 0, 1)
    leaves = move(alpha * (y < foot[1] - 5))
    color = np.where((above & (leaves > 0.02))[..., None], move(color), color)
    stem = [(foot[0], foot[1] + 11), (foot[0], foot[1] - 7)]
    bark, green = (stroke(alpha.shape, stem, width) for width in (9, 4.5))
    color = lay(lay(color, STEM_INK, bark), STEM_GREEN, green)
    return color, np.maximum.reduce([leaves, alpha * moss, bark])


def cut_below(layers: list[Layer], parts: tuple[str, ...], y: float) -> list[Layer]:
    """These parts end there: what is past it is behind something."""
    return [(n, c, a * (grid(a.shape)[1] < y)) if n in parts else (n, c, a) for n, c, a in layers]


def topsy_turvy(layers: list[Layer], body: Body) -> list[Layer]:
    """Mossloth hanging head down: a smile, the light in its eyes and on its
    nose where it falls now, its body drawn up closer behind the head."""

    def head(color, alpha):
        skin = color[292, 187].copy()
        color = wiped(wiped(color, 187, 306, 34, 42), 187, 281, 32, 15)
        color = smile(color, body, (150, 316), (187, 346), (224, 316))
        shape = alpha.shape
        color = lay(color, body.ink, oval(shape, NOSE, 0))
        color = lay(color, skin, oval(shape, NOSE, 5))
        _, y = grid(shape)
        color = lay(color, skin * 1.7, oval(shape, NOSE, 5) * np.clip((y - NOSE[1]) / 34, 0, 1))
        return lay(color, (0.86, 0.80, 0.80), blur(oval(shape, (196, 298, 8, 4.5), 0), 1.2) * 0.85), alpha

    def eyes(color, alpha):
        color, alpha = color.copy(), alpha.copy()
        x, y = grid(alpha.shape)
        for ex in EYES_X:
            # Its brow goes; the eye is turned over, light side up.
            near = np.abs(x - ex) < 60
            found = near & (alpha > 0.5) & (y > BROWS_END)
            ys, xs = np.nonzero(found)
            top, low, left, right = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3
            eye = color[top:low, left:right][::-1].copy(), alpha[top:low, left:right][::-1].copy()
            alpha[near] = 0
            color[top:low, left:right], alpha[top:low, left:right] = eye
        return color, alpha

    layers = on_part(on_part(layers, "head", head), "eyes", eyes)
    layers = on_part(layers, "flame", short_sprout)
    limbs = ("legL", "legR", "armL", "armR", "body")
    return cut_below(nudged(layers, (*limbs, "wings"), -58), limbs, UNDER_BRANCH)
