"""The faces of the library's champions (champions.py), in their cutouts' pixels."""
import cv2
import numpy as np

from brush import blur, grid, lay
from faces import curve, on_part, stroke, wiped
from form import moved
from recipe import Body, Layer


# Mossloth from the front.
NOSE = (187, 288, 27, 20)
STEM_INK, STEM_GREEN = (0.24, 0.17, 0.08), (0.55, 0.80, 0.30)
UNDER_BRANCH = 441  # where the branch it hangs from hides its paws


def oval(shape: tuple[int, int], spot: tuple[float, float, float, float], within: float) -> np.ndarray:
    """An oval (its middle, half width and half height), drawn in by `within`."""
    x, y = grid(shape)
    rx, ry = spot[2] - within, spot[3] - within
    return np.clip((1 - np.hypot((x - spot[0]) / rx, (y - spot[1]) / ry)) * min(rx, ry) + 0.5, 0, 1)


def smile(color: np.ndarray, body: Body, a, low, b, width: float = 5.5) -> np.ndarray:
    return lay(color, body.ink, stroke(color.shape[:2], curve(a, low, b), width))


def nudged(layers: list[Layer], parts: tuple[str, ...], down: float) -> list[Layer]:
    """These parts of the cutout moved down, or up."""
    return [(n, moved(c, 0, down), moved(a, 0, down)) if n in parts else (n, c, a) for n, c, a in layers]


def short_sprout(color: np.ndarray, alpha: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """The sprout on Mossloth's crown smaller, so it hangs whole in the round frame."""
    x, y = grid(alpha.shape)
    foot, share, small = (190, 79), 0.66, 0.44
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
    # Sun through the leaves: their green is fuller than on its head.
    green = above & (color[..., 1] > color[..., 0] + 0.08)
    color = np.where(green[..., None], color * (0.98, 1.10, 0.66), color).clip(0, 1)
    stem = [(foot[0], foot[1] + 11), (foot[0], foot[1] - 7)]
    bark, green = (stroke(alpha.shape, stem, width) for width in (9, 4.5))
    color = lay(lay(color, STEM_INK, bark), STEM_GREEN, green)
    return color, np.maximum.reduce([leaves, alpha * moss, bark])


def cut_below(layers: list[Layer], parts: tuple[str, ...], y: float) -> list[Layer]:
    """These parts end there: what is past it is behind something."""
    return [(n, c, a * (grid(a.shape)[1] < y)) if n in parts else (n, c, a) for n, c, a in layers]


def topsy_turvy(layers: list[Layer], body: Body) -> list[Layer]:
    """Mossloth hanging head down: a smile, the light on its nose
    where it falls now, its body drawn up closer behind the head."""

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

    layers = on_part(layers, "head", head)
    layers = on_part(layers, "flame", short_sprout)
    limbs = ("legL", "legR", "armL", "armR", "body")
    return cut_below(nudged(layers, (*limbs, "wings"), -30), limbs, UNDER_BRANCH)
