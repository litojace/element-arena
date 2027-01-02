"""How the seventh zone is painted over: a storm's dusk, its clouds dark with a
cold light inside them, in the story's soft fog."""
import courtkit  # noqa: F401
from dataclasses import replace

from paint import Air

from spire import cloudsea, edges, rain

from .platform import DEEP

AIR = Air(haze="#8593ad", near=0, far=1, least=0, most=0, lift="#04060a", warm="#eef3ff",
          pen=0.95, sun=(0.02, 0.03, 0.05), shade=(0.0, 0.01, 0.05), rich=1.0, under=0.28,
          sea=("#2b3346", "#4f5b75", "#8191ad"))
SEA = cloudsea.Sea(AIR, replace(AIR, sea=("#424d65", "#64718d", "#90a0bd")), DEEP, "#2c3448", clear=(-150, -90), amid=150,
                   inside=((-130, 300, 120, 0.7), (-240, 640, 110, 0.6), (1660, 90, 110, 0.7), (690, -170, 150, 0.5), (1730, 640, 120, 0.8)),
                   inner="#a4b8f4")
GRAIN = 0.05
# Walls, steps and paving are built straight: the brush holds still.
WANDER = 0


def air(layer, img):
    img, veil = cloudsea.paint(SEA, layer, img)
    if layer.meta["part"] == "around":
        img = edges.edged(layer, img, "#a9bfee", 0.20, 9, 0.13)
    return rain.curtains(layer, img, "#b9c9e6", 0.20, 7), veil
