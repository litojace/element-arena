"""How the bed is painted over: a clear evening, a thin pen, and the clouds round
it in the story's soft fog."""
import courtkit  # noqa: F401
import os

import fog_brush
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air

from spire_zone_1.air import evened

from . import palette as P
from . import plan

AIR = Air(haze="#c9b6dc", near=0, far=1, least=0, most=0, lift="#0a0712", warm="#fff0e6",
          pen=0.72, sun=(0.045, 0.03, 0.02), shade=(0.02, 0.012, 0.045), rich=1.04, under=0.30,
          sea=("#8d8cc8", "#d9c6de", "#fff3e6"))
# How much of the clouds lies in the shade, the body's own color and the light.
TONES = 8, 52, 97
GRAIN = 0.022
# Wood and seams are straight: the brush holds still.
WANDER = 0
# Far off, behind the headboard, the clouds sink into the evening (rows from, to, how much).
FAR = 40.0, -230.0, 0.62
# In the clouds: what lies in a thing's shade, what the lamp warms, their mist.
DENT, LAMP, MIST = "#7d78b8", "#ffe3b0", "#b4aed8"


def depth(layer):
    """What shows between the clouds: the evening far below."""
    return mix(rgb(P.DEEP), rgb(P.DEEP_LOW), smooth(0.35, 0.75, layer.cloudy(210, 3, 3)) * 0.8)


def pool(layer, x, y, wide, deep):
    """A soft oval on the picture, 1 in its middle."""
    return np.exp(-(((layer.cols() - x) / wide) ** 2 + ((layer.rows() - y) / deep) ** 2) ** 1.5).astype(np.float32)


def foot(layer, soft):
    """Where the bank lies that the bed's foot sinks into, `soft` px at its ends."""
    cols = layer.cols()
    return smooth(1016, 1016 + soft, layer.rows()) * smooth(-60 - 2 * soft, -60, cols) * smooth(1660 + 2 * soft, 1660, cols)


def sunk(layer):
    """How much of each thing's foot has gone into the cloud it stands in."""
    up, cols, rows = layer.up(), layer.cols(), layer.rows()
    at = plan.SUNK
    thin = lambda who: smooth(*at[who], up)
    bed = (cols > -110) & (cols < 1710)
    gone = np.where(bed, thin("bed") * (rows > 900), np.where(cols < 800, thin("slippers"), thin("stool")))
    thing = (layer.kind == THING).astype(np.float32)
    return layer.blur(thing * gone, 0.8) * layer.blur(thing, 0.3)


def touched(layer, img, cloud):
    """Where things press into the clouds: their shade, the lit lip in front of
    the dent, and the lamp's warm round under and beside the stool."""
    low = -plan.CLOUD_TOP
    for x, y in plan.SLIPPERS:
        img = mix(img, rgb(AIR.sea[2]), 0.55 * cloud * pool(layer, x + 4, y + low + 50, 60, 18))
        img = mix(img, rgb(DENT), 0.85 * cloud * pool(layer, x + 6, y + low + 8, 54, 46))
    x, y = plan.STOOL
    img = mix(img, rgb(LAMP), 0.70 * cloud * pool(layer, x - 4, y + low + 10, 128, 88))
    img = mix(img, rgb(DENT), 0.50 * cloud * pool(layer, x + 14, y + low + 24, 78, 30))
    for side in (-58, 58):
        img = mix(img, rgb(DENT), 0.80 * cloud * pool(layer, x + side + 3, y + 24 + 112, 24, 11))
    # The bed's own shade on the bank that rises at its foot.
    under = foot(layer, 45) * smooth(1200, 1090, layer.rows())
    return mix(img, rgb(DENT), 0.45 * cloud * under)


def rounded(layer, img):
    """The bolsters' lower sides, turned from the light."""
    b, cols, rows = plan.BOLSTERS, layer.cols(), layer.rows()
    here = (np.abs(np.abs(cols - 800) - 800 - b["out"]) < b["r"] + 1) & (rows > -60) & (rows < 897) & (layer.kind == THING)
    low = smooth(36, 12, layer.up()) * here
    return mix(img, img * np.array((0.66, 0.60, 0.78), np.float32), layer.blur(low.astype(np.float32), 1.2) * here)


def air(layer, img):
    veil = np.zeros(layer.shape, np.float32)
    img = rounded(layer, img)
    if not os.path.exists(fog_brush.path(layer.stem)):
        return img, veil
    clouds = fog_brush.read(layer, layer.stem, None)
    low = smooth(-150, -210, layer.up()) * (layer.kind != THING)
    img = mix(img, depth(layer), np.maximum(low, 1 - layer.alpha))
    gone = sunk(layer)
    img = mix(img, rgb(MIST), gone)
    sea, _ = clouds.over(AIR, img, 1 - clouds.cover, TONES)
    # The bank at its foot lies in the bed's shadow: there its tops need light too.
    lit, _ = evened(layer, clouds)[0].over(AIR, img, 1 - clouds.cover, TONES)
    img = mix(sea, lit, 0.8 * foot(layer, 90))
    img = touched(layer, img, np.maximum(clouds.cover, gone))
    layer.hidden = np.maximum(smooth(0.05, 0.6, clouds.cover), smooth(0.05, 0.5, gone))
    far = FAR[2] * smooth(FAR[0], FAR[1], layer.rows()) * np.maximum(clouds.cover, 1 - layer.alpha)
    sky = mix(rgb(P.SKY_LOW), rgb(P.SKY_HIGH), smooth(-120, -400, np.broadcast_to(layer.rows(), layer.shape)))
    return mix(img, sky, far), far.astype(np.float32)
