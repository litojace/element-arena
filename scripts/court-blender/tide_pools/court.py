"""Lily Marsh: a firm meadow at golden hour in the middle of a still lake."""
import courtkit  # noqa: F401
from light import Light

from . import ground, water
from .land import ponds

LIGHT = Light()


def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


def stand_round(layout, part):
    water.lake((-860, 2460, -560, 1700))
    if part == "dress":
        for k, (a, b, r) in enumerate(ponds(layout["hazards"])):
            water.pond(f"pond-{k}", a, b, r)


def cover(layout):
    return []
