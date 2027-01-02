"""How the sixth zone is painted over: dusk over clouds of ash, in the story's soft
fog; the last sun, low at the left, lights their sides orange."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import adrift, cloudsea

from .platform import DEEP

AIR = Air(haze="#c98a78", near=0, far=1, least=0, most=0, lift="#080303", warm="#fff0e2",
          pen=0.95, sun=(0.05, 0.03, 0.01), shade=(0.03, 0.0, 0.04), rich=1.0, under=0.28,
          sea=("#5c3644", "#a2624f", "#f6a267"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#87534f", "#bc7659", "#f9b27c")), DEEP, "#613a48", clear=(-184, -164),
                   inside=((-420, -60, 480, 0.75),), inner="#ff7a34")
GRAIN = 0.05
# Sky lanterns somebody let go (world px, and how wide): small and far off, in
# loose groups.
LANTERNS = (
    (-196, 34, 12), (-262, 92, 9), (-34, -168, 10), (-58, 318, 9), (-240, 388, 8),
    (212, -214, 9), (268, -176, 11), (640, -262, 8), (1016, -196, 10), (1078, -236, 8), (1392, -182, 9),
    (1712, 122, 9), (1858, 246, 11), (1776, 330, 8), (1690, 640, 9), (-880, 120, 11), (-640, -60, 9), (2230, 30, 10), (2380, 300, 9),
)
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    img, veil = cloudsea.paint(SEA, layer, img)
    img = adrift.sparks(layer, img, (-900, 2500, -460, 1200), 230, "#ff9d52", 11)
    return adrift.lanterns(layer, img, LANTERNS, "#e0813f", "#ffdc96"), veil
