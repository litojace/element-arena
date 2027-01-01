"""How the sixth zone is painted over: an orange dusk over clouds of ash, in the
story's soft fog."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import cloudsea

from .platform import DEEP

AIR = Air(haze="#c98a78", near=0, far=1, least=0, most=0, lift="#080303", warm="#fff0e2",
          pen=0.95, sun=(0.05, 0.03, 0.01), shade=(0.03, 0.0, 0.04), rich=1.0, under=0.28,
          sea=("#5b3c50", "#95666a", "#eaa684"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#83585f", "#b07a74", "#efb190")), DEEP, "#5d3a50", clear=(-150, -90))
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    return cloudsea.paint(SEA, layer, img)
