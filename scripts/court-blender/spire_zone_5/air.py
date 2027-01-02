"""How the fifth zone is painted over: dawn. A low sun at the left lights the clouds
rose and peach, pale gold far off; the day's blue is only high up."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import cloudsea

from .platform import DEEP

AIR = Air(haze="#ffe6cc", near=0, far=1, least=0, most=0, lift="#060402", warm="#fff2e0",
          pen=0.95, sun=(0.05, 0.045, 0.02), shade=(0.03, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#c48f9f", "#f2b296", "#ffe4bb"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#dcaaab", "#f6c5a8", "#ffeecd")), DEEP, "#f9dcae", clear=(-196, -172), sunk=(-172, -318), amid=150,
                   high=("#9cc6ec", -50, -235, 0.88), inside=((-760, 180, 760, 0.55),), inner="#ffb071")
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    return cloudsea.paint(SEA, layer, img)
