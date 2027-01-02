"""How the third zone is painted over: dusk in the mountains, mist round the
tower in the story's soft fog."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import cloudsea

from .platform import DEEP

AIR = Air(haze="#55628c", near=0, far=1, least=0, most=0, lift="#04040c", warm="#f4f2ff",
          pen=0.95, sun=(0.02, 0.02, 0.04), shade=(0.01, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#2b3559", "#434f75", "#606e94"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#3c486c", "#4e5b80", "#68779b")), DEEP, "#232c4c", clear=(-150, -90))
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    return cloudsea.paint(SEA, layer, img)
