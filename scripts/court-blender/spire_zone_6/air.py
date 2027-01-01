"""How the sixth zone is painted over: dusk over clouds of ash, in the story's soft
fog; the last sun, low at the left, lights their sides orange."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import cloudsea

from .platform import DEEP

AIR = Air(haze="#c98a78", near=0, far=1, least=0, most=0, lift="#080303", warm="#fff0e2",
          pen=0.95, sun=(0.05, 0.03, 0.01), shade=(0.03, 0.0, 0.04), rich=1.0, under=0.28,
          sea=("#5c3644", "#a2624f", "#f6a267"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#87534f", "#bc7659", "#f9b27c")), DEEP, "#613a48", clear=(-184, -164),
                   inside=((-420, -60, 480, 0.75),), inner="#ff7a34")
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    return cloudsea.paint(SEA, layer, img)
