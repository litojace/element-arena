"""Lily Marsh: a firm meadow at golden hour in the middle of a still lake."""
import courtkit  # noqa: F401
from light import Light

from . import afloat, beyond, finds, growth, ground, planks, water
from .bank import banks
from .cover import cover  # noqa: F401
from .land import ponds

LIGHT = Light()


def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


def stand_round(layout, part):
    dressed = part in ("dress", "cover")
    hazards = layout["hazards"] if dressed else []
    planks.laid(layout, dressed)
    growth.tussocks(hazards, lambda x, y: ground.surface(x, y, layout, dressed))
    finds.strewn(layout, dressed)
    flora = afloat.Flora()
    if dressed:
        for k, (a, b, r) in enumerate(ponds(hazards)):
            water.pond(f"pond-{k}", a, b, r)
        growth.pond_fringe(hazards)
        growth.pond_reeds(hazards)
        afloat.on_ponds(layout, flora)
    if part in ("court", "around"):
        water.lake((-860, 2460, -560, 1700))
        banks()
        beyond.stood()
        growth.shore_grass()
        growth.bank_growth()
        growth.islet_reeds()
        afloat.on_lake(flora)

