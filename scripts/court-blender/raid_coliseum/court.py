"""Cragmuff's coliseum: the ram who wears a pillar for a crown holds what is
left of an old arena."""
import courtkit  # noqa: F401
from light import Light

from . import ground

LIGHT = Light()


def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


def stand_round(layout, part):
    pass


def cover(layout):
    return []
