"""The hollow's own light, painted over the render: what the lamps and the
great crystals throw on the rock near them, the glints on their points, and
the still lights in the lake."""
import courtkit  # noqa: F401
import cv2
import numpy as np
from kinds import FIRE, WATER
from noise import mix, rgb, smooth

from . import palette as P
from .geode import AT, BUNCHES
from .ground import BACK, FRONT, LAKE, LAMPS, LEDGE, SIDE
from .hall import ISLES

F = np.float32
STILL = 190  # how many lights lie in the water, over the whole surround
UPPER = 0.16  # and which share of them in the upper lake, by the back wall


def sources():
    """What shines, on the picture: x, y, reach (px), color, how strongly."""
    out = [(x + 16, y - LEDGE - 38, 118, P.LAMPLIGHT, 1.25) for x, y in LAMPS]
    out += [(x, y - LEDGE - tall * 0.30, 40 + tall * 0.72, hue.light, 0.62) for x, y, tall, hue, _ in BUNCHES]
    out.append((AT[0], AT[1] - LEDGE - 40, 190, P.TEAL.light, 0.60))
    out += [(x, y - 2 * LAKE - wide * 0.4, 26 + wide * 0.55, hue.light, 0.50) for x, y, wide, hue in ISLES]
    return out


def _patch(layer, x, y, reach):
    """The part of the picture within reach of a place, and how far off (1 at
    its reach) and which way its points lie; None when it is out of view."""
    x0, _, y0, _ = layer.meta["window"]
    h, w = layer.shape
    s = layer.scale
    a, b = (int(np.clip(round((v - x0) * s), 0, w)) for v in (x - reach, x + reach))
    c, d = (int(np.clip(round((v - y0) * s), 0, h)) for v in (y - reach, y + reach))
    if a >= b or c >= d:
        return None
    dx = (np.arange(a, b, dtype=F)[None] / s + x0 - x) / reach
    dy = (np.arange(c, d, dtype=F)[:, None] / s + y0 - y) / reach
    return (slice(c, d), slice(a, b)), np.hypot(dx, dy), dx, dy


def lit(layer, img):
    """Light that falls round each source and fades to nothing at its reach,
    stronger on what is turned to it. None of it lies where people fight."""
    rows = layer.rows()
    off = np.maximum(smooth(BACK + 4, BACK - 26, rows), np.maximum(smooth(FRONT - 24, FRONT + 4, rows), np.maximum(smooth(-SIDE + 8, -SIDE - 6, layer.cols()), smooth(1592 + SIDE, 1606 + SIDE, layer.cols()))))
    off = np.broadcast_to(off, layer.shape)
    for x, y, reach, tone, much in sources():
        seen = _patch(layer, x, y, reach)
        if seen is None:
            continue
        at, away, dx, dy = seen
        n = layer.normal[at]
        turned = np.clip(0.62 - 0.38 * (n[..., 0] * dx - n[..., 2] * dy) / np.maximum(away, 0.08), 0.15, 1)
        fall = (much * smooth(1.0, 0.0, away) ** 1.5 * turned * off[at])[..., None]
        c = rgb(tone)
        img[at] = 1 - (1 - np.clip(img[at] * (1 + 1.1 * fall * c), 0, 1)) * (1 - 0.26 * fall * c)
    return img


def seams_glow(layer, img):
    """The seams shine on the rock beside them, close by and further off."""
    lit = layer.colour * (layer.kind == FIRE)[..., None]
    halo = sum(np.dstack([layer.blur(lit[..., i], wide) for i in range(3)]) * much for wide, much in ((2.2, 0.9), (9.0, 2.4)))
    return 1 - (1 - img) * (1 - np.clip(halo, 0, 0.8))


def glint(layer, img, x, y, size):
    """A crisp light on a crystal's point: four short rays and a small heart."""
    seen = _patch(layer, x, y, size)
    if seen is None:
        return
    at, away, dx, dy = seen
    ray = lambda along, across: np.exp(-((across / (0.055 * (1.05 - np.minimum(along, 1)) + 0.012)) ** 2)) * smooth(1.0, 0.1, along)
    star = np.maximum(ray(np.abs(dx), np.abs(dy)) * 0.8, ray(np.abs(dy), np.abs(dx)))
    img[at] = mix(img[at], np.ones(3, F), np.clip(np.maximum(star, np.exp(-((away / 0.20) ** 2))), 0, 1) * 0.95)


def glints(layer, img):
    if layer.meta["part"].startswith("cover"):
        # On a piece of cover: its highest point.
        solid = layer.alpha > 0.6
        row = int(np.argmax(solid.any(1)))
        x0, _, y0, _ = layer.meta["window"]
        at = np.flatnonzero(solid[row])
        glint(layer, img, at.mean() / layer.scale + x0, row / layer.scale + y0 + 4, 8)
        return img
    for x, y, tall, *_ in BUNCHES:
        glint(layer, img, x, y - LEDGE - tall + 5, 5 + tall * 0.09)
    for x, y, wide, _ in ISLES:
        # Its rock and its crystals stand on the lake's own low water.
        glint(layer, img, x - wide * 0.05, y - 2 * LAKE - wide * 0.80 + 4, 4 + wide * 0.05)
    return img


def deep_lights(layer, img):
    """Small lights that hang still in the dark water round the shelf."""
    r = np.random.default_rng(77)
    x0, _, y0, _ = layer.meta["window"]
    s = layer.scale
    dots = np.zeros((*layer.shape, 3), F)
    for k in range(STILL):
        x, y, big = float(r.uniform(-800, 2400)), float(r.uniform(-245, -140) if r.random() < UPPER else r.uniform(-140, 1628)), float(r.random()) ** 2
        tone = rgb((P.TEAL.light, P.TEAL.light, P.BLUE.light, P.AMBER.light)[k % 4])
        cv2.circle(dots, (round((x - x0) * s), round((y - y0) * s)), max(1, round((1.1 + 1.3 * big) * s)), tuple(float(v) for v in tone * (0.5 + 0.5 * big)), -1, cv2.LINE_AA)
    glow = sum(np.dstack([layer.blur(dots[..., i], wide) for i in range(3)]) * much for wide, much in ((0.5, 0.9), (4.5, 5.0)))
    rows, cols = layer.rows(), layer.cols()
    lake = (layer.kind == WATER) & ((cols < -SIDE) | (cols > 1600 + SIDE) | (rows > FRONT) | (rows < BACK - 60))
    return 1 - (1 - img) * (1 - np.clip(glow, 0, 0.9) * lake[..., None])
