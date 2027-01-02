"""How the first zone is painted over: a golden afternoon, and the clouds round
the tower in the story's soft fog."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import cloudsea

from .platform import DEEP

AIR = Air(haze="#f3e3cc", near=0, far=1, least=0, most=0, lift="#080402", warm="#fff6e6",
          pen=0.95, sun=(0.05, 0.045, 0.02), shade=(0.03, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#6a80c4", "#bcc0e0", "#fff3df"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#c6cfee", "#ebebf6", "#fff8ea")), DEEP, "#6f92cb")
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    return cloudsea.paint(SEA, layer, img)
