"""The whole garden at one time of night: every lamp out, or one depth's
burning."""
from dataclasses import replace

import trailkit  # noqa: F401
import kit
from gardens_moon import moonlight, sky
from lantern_yard.lamps import glow

from . import hill, shore
from .planting import Garden

MOON_AT = (1350, 171)
SKY = sky(MOON_AT, 330)
# The sky as the lake shows it, a little lighter than overhead.
IN_WATER = replace(SKY, colours=("#1f2a6c", "#2c3a86", "#3c4a9c", "#5a5cae", "#7a74bc"))

GLOW = 9.0   # how much stronger than the map's a lamp shines on what is round it
FLAME = 0.62  # and how much weaker it looks itself: at the map's it burns white


def night(lit=None):
    hill.lay()
    garden = Garden(lit)
    garden.plant()
    shore.quay()
    shore.jetty()
    moonlight()
    shore.lake(IN_WATER)
    for at, power in garden.lamps:
        glow(at, power * GLOW, colour="#ffa24a", size=0.05)
    amber(FLAME)


def amber(k):
    """Every lamp's own light, turned down until its color shows."""
    for m in kit.D.materials:
        body = m.node_tree and m.node_tree.nodes.get("Principled BSDF")
        if body and body.inputs["Emission Strength"].default_value > 0.5:
            body.inputs["Emission Strength"].default_value *= k
