"""How the fifth zone is painted over: a clear morning, thin clouds round the
terraces in the story's soft fog."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import cloudsea

from .platform import DEEP

AIR = Air(haze="#fff0d6", near=0, far=1, least=0, most=0, lift="#060402", warm="#fff8ea",
          pen=0.95, sun=(0.05, 0.045, 0.02), shade=(0.03, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#9db4dc", "#e6e4ee", "#fff9ea"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#d3dbee", "#f2eff2", "#fffaee")), DEEP, "#a8c0e2", clear=(-220, -198))
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    return cloudsea.paint(SEA, layer, img)
