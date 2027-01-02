"""How the campsite is painted over: late golden light, a thin pen, the clouds
round the rim in the story's soft fog and a warm haze over the crater."""
import courtkit  # noqa: F401
import os

import cv2
import fog_brush
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air

from . import palette as P
from . import plan

AIR = Air(haze="#cdb9d6", near=0, far=1, least=0, most=0, lift="#070a12", warm="#fff0e0",
          pen=0.72, sun=(0.030, 0.028, 0.018), shade=(0.006, 0.014, 0.034), rich=1.02, under=0.30,
          sea=("#a5819c", "#e6bfae", "#fff0da"))
# How much of the clouds lies in the shade, the body's own color and the light.
TONES = 8, 52, 97
GRAIN = 0.020
# Logs, poles and canvas are built: the brush holds still.
WANDER = 0
# The crater's breath: its color, and how much of it at most.
BREATH = "#f0905a", 0.24
# The coals' own light: its color, how much at most, how far it reaches (px).
EMBERS = "#ffb070", 0.30, 190


# Rock narrower than this at the rim is closed over, past this far from the
# floor, where it sticks out by about this much (px).
SLIVER, RIM, STICKS = 96, 215, 9


def deep(layer):
    """What shows between the clouds: the evening far below."""
    return mix(rgb(P.DEEP), rgb(P.DEEP_LOW), smooth(0.35, 0.75, layer.cloudy(210, 3, 3)) * 0.8)


def over_lake(layer):
    """1 over the crater: no cloud floats in its heat."""
    c = plan.CRATER
    far = np.hypot((layer.cols() - c["x"]) / (c["wide"] * 1.1), (layer.rows() - c["y"] - c["up"] * -1) / (c["deep"] * 1.2))
    return smooth(1.0, 0.86, far).astype(np.float32) * (layer.rows() < -150)


def breath(layer):
    """Warm haze that hangs over the lake and thins out before the camp."""
    c, rows, cols = plan.CRATER, layer.rows(), layer.cols()
    over = smooth(-190, -400, rows) * smooth(c["wide"] * 1.25, c["wide"] * 0.5, np.abs(cols - c["x"]))
    return BREATH[1] * over * (0.6 + 0.8 * smooth(0.3, 0.7, layer.cloudy(260, 3, 5)))


def embers(layer):
    """Soft warm light round the kettle's coals; none of it gets to the floor."""
    x, y = plan.KETTLE
    far = np.hypot(layer.cols() - x, (layer.rows() - y + 20) * 1.5) / EMBERS[2]
    return (EMBERS[1] * smooth(1.0, 0.05, far) * (layer.rows() < -24)).astype(np.float32)


def close_slivers(layer, clouds, img):
    """Cloud over thin bits of rock that peep through a gap at the rim: a spike
    or a crumb there reads as something that floats. Broad rock stays."""
    round_ = lambda px: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * round(px * layer.scale) + 1,) * 2)
    seen = ((clouds.cover < 0.50) & (layer.kind == THING)).astype(np.uint8)
    broad = cv2.morphologyEx(seen, cv2.MORPH_OPEN, round_(SLIVER / 2))
    rim = np.maximum(-layer.cols(), layer.cols() - 1600) > RIM
    thin = ((seen > broad) & rim).astype(np.uint8)
    # The corners of broad rock come off as well: only what sticks out is a sliver.
    count, name, stats, _ = cv2.connectedComponentsWithStats(thin)
    out = [n for n in range(1, count) if stats[n, cv2.CC_STAT_AREA] > (STICKS * layer.scale) ** 2]
    mask = cv2.dilate(np.isin(name, out).astype(np.uint8), round_(13)) * (1 - cv2.dilate(broad, round_(2)))
    # The color of the whole cloud beside it, and of nothing else.
    cloud = (clouds.cover > 0.985).astype(np.float32)
    # (Near by where there is some; else, among thin cloud, from further off.)
    near = lambda a, px: cv2.GaussianBlur(a, (0, 0), px * layer.scale)
    close, wide = near(cloud, 16), near(cloud, 60)
    fill = lambda some, px: near(img * cloud[..., None], px) / np.maximum(some, 1e-3)[..., None]
    fill = mix(fill(wide, 60), fill(close, 16), smooth(0.02, 0.15, close))
    return mix(img, fill, cv2.GaussianBlur(mask.astype(np.float32), (0, 0), 1.6 * layer.scale))


def air(layer, img):
    low = smooth(-150, -400, layer.up())
    veil = (0.75 * low * (1 - over_lake(layer))).astype(np.float32)
    img = mix(img, deep(layer), np.maximum(veil, 1 - layer.alpha))
    under = 0.0
    if os.path.exists(fog_brush.path(layer.stem)):
        clouds = fog_brush.read(layer, layer.stem, None)
        painted, _ = clouds.over(AIR, img, 1 - clouds.cover, TONES)
        clear = over_lake(layer)
        painted = close_slivers(layer, clouds, painted.astype(np.float32))
        img = mix(painted, img, clear)
        layer.hidden = under = smooth(0.05, 0.6, clouds.cover) * (1 - clear)
    # Far off the clouds sink into the evening sky.
    sky = np.maximum(layer.kind != THING, under)
    far = 0.55 * smooth(-60, -330, layer.rows()) * sky
    img = mix(img, rgb(P.SKY_LOW), far)
    img = mix(img, rgb(BREATH[0]), breath(layer))
    # Light adds to what it falls on.
    lit = img * (1 + 1.1 * rgb(EMBERS[0]))
    return mix(img, np.minimum(lit, 1), embers(layer)), veil
