"""How the fourth zone is painted over: a rose dusk over the clouds, in the
story's soft fog."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import cloudsea

from .platform import DEEP

AIR = Air(haze="#e6c6e0", near=0, far=1, least=0, most=0, lift="#05040c", warm="#fff4fa",
          pen=0.95, sun=(0.045, 0.03, 0.04), shade=(0.01, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#7e86cc", "#c3b9e2", "#ffe3ea"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#b9b6e2", "#dccfea", "#ffe8ee")), DEEP, "#7d86cc", clear=(-150, -90))
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    return cloudsea.paint(SEA, layer, img)
