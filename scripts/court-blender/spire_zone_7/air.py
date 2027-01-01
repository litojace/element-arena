"""How the seventh zone is painted over: a storm's dusk, its clouds dark with a
cold light inside them, in the story's soft fog."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import cloudsea

from .platform import DEEP

AIR = Air(haze="#8593ad", near=0, far=1, least=0, most=0, lift="#04060a", warm="#eef3ff",
          pen=0.95, sun=(0.02, 0.03, 0.05), shade=(0.0, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#2b3346", "#55617c", "#a3b3cf"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#46516a", "#6d7b98", "#b4c3dc")), DEEP, "#2c3448")
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    return cloudsea.paint(SEA, layer, img)
