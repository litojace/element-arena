"""How the hollow is painted over: cool light, the glow of its crystals and
lamps, crisp broken rock, and a blue-violet mist that thickens over the upper
lake until the hall's end is lost in it."""
import courtkit  # noqa: F401
import numpy as np
from kinds import THING
from noise import mix, rgb, smooth
from paint import Air, bloom
from paint_court import speckle

from . import shine

AIR = Air(haze="#575394", near=0, far=1, least=0, most=0, lift="#04030c", warm="#fbf6ff",
          pen=0.95, sun=(0.05, 0.05, 0.05), shade=(0.01, 0.01, 0.05), rich=1.10, under=0.30, ink=(0.075, 0.055, 0.115), bloom=0.85)
# The rows over which the mist thickens, and how thick it gets.
MIST, END = (-150.0, -300.0, 0.36), (-290.0, -440.0, 0.78)
GRAIN = 0.045


def broken(layer, img):
    """Rock that split shows it: fine level beds, and a grain, sharper than its forms."""
    rows, cols = layer.rows(), layer.cols()
    dull = 1 - smooth(0.16, 0.34, img.max(-1) - img.min(-1))   # rock, not crystal
    beds = np.sin((rows + (layer.cloudy(70, 21, 3) - 0.5) * 16) * 1.15) * smooth(0.42, 0.62, layer.cloudy(44, 22, 3))
    fine = 0.6 * speckle(layer, 1.1, 23) + 0.5 * speckle(layer, 2.4, 24)
    steep = smooth(0.75, 0.35, layer.normal[..., 2])
    return img * (1 + ((layer.kind == THING) * dull * (0.055 * beds * steep + 0.055 * fine))[..., None])


def air(layer, img):
    img = shine.seams_glow(layer, shine.lit(layer, broken(layer, img)))
    img = shine.glints(layer, bloom(layer, AIR, shine.deep_lights(layer, img)))
    rows = layer.rows() + (layer.cloudy(160, 5, 3) - 0.5) * 40
    thick = lambda near, far, most: np.broadcast_to(most * smooth(near, far, rows), layer.shape)
    veil = np.maximum(thick(*MIST), thick(*END))
    return mix(img, rgb(AIR.haze), veil), veil
