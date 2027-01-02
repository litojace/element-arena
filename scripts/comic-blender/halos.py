"""A soft halo round whatever shines in a layer: its lamps' globes and the
moon. A place names the layers that have them:

  HALOS = {"night": Halo("#ffd9a0", 3.0, 0.55)}

Unlike the trail maps' bloom, it shows against the open sky of a see-through
layer too."""
from dataclasses import dataclass

import trailkit  # noqa: F401
import cv2
import numpy as np
from kinds import FIRE, LAMP, THING
from noise import rgb

F = np.float32
SHINING = 0.93  # how bright a lamp's own globe is, and nothing else
MIDDLE = 1800.0  # of the frame
LEAST = 5.0     # units across: smaller ones are glints and stars


@dataclass(frozen=True)
class Halo:
    """`reach`: how many of its own radii it spreads past the thing's edge;
    `strong`: its light at that edge, 0 to 1. The moon, so much bigger, has
    less of both, and a colour of its own, or None where nothing is a moon.
    `colour`: or two, for the lamps left and right of the frame's middle.
    `tubes`: how strongly what glows and is no globe (neon signs, of the kind
    LAMP; lightning, of the kind FIRE) lights the air, each in its own colour: a
    LAMP has its light from them alone. `kinds` and `shining`: of which things,
    and how bright, the globes are. `spots`: (unit, row, radius) of each light
    that is no globe at all, as a flame."""
    colour: str | tuple[str, str]
    reach: float = 3.0
    strong: float = 0.5
    moon: str | None = "#cfcaff"
    tubes: float = 0.0
    kinds: tuple = (THING, LAMP)
    shining: float = SHINING
    spots: tuple = ()


def _shining(layer, halo):
    """(across, row, radius, whether the moon) of each, in pixels."""
    left, _, top, _ = layer.meta["window"] if halo.spots else (0,) * 4
    for unit, row, r in halo.spots:
        yield (unit - left) * layer.scale, (row - top) * layer.scale, r * layer.scale, False
    kinds = [k for k in halo.kinds if k != LAMP] if halo.tubes else halo.kinds
    for moon, mask in ((False, (layer.colour.min(-1) > halo.shining - 0.18) & (layer.colour.max(-1) > halo.shining) & np.isin(layer.kind, kinds)), (True, layer.kind == FIRE)):
        count, _, box, middle = cv2.connectedComponentsWithStats(mask.astype(np.uint8), connectivity=8)
        for i in range(1, count):
            wide, tall, area = box[i, cv2.CC_STAT_WIDTH], box[i, cv2.CC_STAT_HEIGHT], box[i, cv2.CC_STAT_AREA]
            globe = moon or (0.6 < wide / tall < 1.7 and area > 0.6 * wide * tall)
            if globe and min(wide, tall) > LEAST * layer.scale:
                left, top = box[i, cv2.CC_STAT_LEFT], box[i, cv2.CC_STAT_TOP]
                yield left + wide / 2, top + tall / 2, max(wide, tall) / 2, moon


def _colour(layer, halo, x):
    if isinstance(halo.colour, str):
        return halo.colour
    return halo.colour[int(x / layer.scale + layer.meta["window"][0] > MIDDLE)]


def lights(layer, halo):
    """The halos alone: their light, and how much of it lies on each point."""
    h, w = layer.shape
    much, tint = np.zeros((h, w), F), np.zeros((h, w, 3), F)
    for x, y, r, moon in _shining(layer, halo):
        if moon and not halo.moon:
            continue
        far = int(r * (1 + 3 * halo.reach))
        x0, x1, y0, y1 = max(0, int(x) - far), min(w, int(x) + far), max(0, int(y) - far), min(h, int(y) + far)
        rows, cols = np.mgrid[y0:y1, x0:x1].astype(F)
        reach, strong = (0.6 * halo.reach, 0.7 * halo.strong) if moon else (halo.reach, halo.strong)
        off = np.clip(np.hypot(cols - x, rows - y) / r - 1, 0, None) / reach
        lit = strong * (0.6 * np.exp(-(off * 2.4) ** 1.2) + 0.4 * np.exp(-(off * 1.3) ** 2)) * np.clip(3 - off, 0, 1)
        spot = slice(y0, y1), slice(x0, x1)
        much[spot] = 1 - (1 - much[spot]) * (1 - lit)
        tint[spot] += lit[..., None] * rgb(halo.moon if moon else _colour(layer, halo, x))
    if halo.tubes:
        glass = layer.colour * np.isin(layer.kind, (LAMP, FIRE))[..., None]
        spread = sum(np.dstack([layer.blur(glass[..., i], units) for i in range(3)]) * k for units, k in ((6, 0.7), (20, 1.0), (46, 0.8))) * halo.tubes
        lit = np.clip(spread.max(-1), 0, 0.85)
        tint += spread * (lit / np.maximum(spread.max(-1), 1e-4))[..., None]
        much = 1 - (1 - much) * (1 - lit)
    share = np.maximum(tint.max(-1, keepdims=True), 1e-4)
    return tint / share, much


def over(out, tint, much):
    """Light over a painted layer: on what stands there, and as a thin veil
    over what is open."""
    see, m = (out[..., 3:] if out.shape[-1] == 4 else np.ones((*much.shape, 1), F)), much[..., None]
    solid = 1 - (1 - out[..., :3]) * (1 - tint * m)
    alpha = see + m * (1 - see)
    colour = (solid * see + tint * m * (1 - see)) / np.maximum(alpha, 1e-4)
    return np.dstack([colour, alpha]) if out.shape[-1] == 4 else solid


def shone(layer, out, halo):
    """A painted layer with its halos."""
    return over(out, *lights(layer, halo))
