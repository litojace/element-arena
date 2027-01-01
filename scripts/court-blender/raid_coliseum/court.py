"""Cragmuff's coliseum: the ram who wears a pillar for a crown holds what is
left of an old arena."""
import courtkit  # noqa: F401
from light import Light

from . import beyond, flanks, ground, stands
from .cover import cover  # noqa: F401

LIGHT = Light(sun_colour="#fff0d2", sky_colour="#b4c8ee", front_colour="#fbe6c6")


def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


def stand_round(layout, part):
    if part in ("court", "around"):
        stands.stand()
        flanks.stand()
    if part == "around":
        beyond.stand()
