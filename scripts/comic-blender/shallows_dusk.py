"""Pearlwater Shallows as the sun goes down behind the idol (chapter 2, the
marsh to the court): light from low ahead of us, every shade toward us
(backdrops/shallows-ground.ts, DUSK_SUN)."""
from dataclasses import replace

import trailkit  # noqa: F401
import model
from paint import Air, Sky

SUN_AT = (1685, 460)  # where it shows, in the picture's units

_DUSK = dict(lift="#0c0612", warm="#ffecd8", sun=(0.24, 0.12, 0.01), shade=(0.03, 0.0, 0.06), rich=1.05, ink=(0.115, 0.060, 0.090))
NEAR_AIR = Air(haze="#f0b39c", near=11.0, far=60.0, least=0.03, most=0.50, pen=0.85, **_DUSK)
# The far sea is built a tenth as large and as near as it lies.
FAR_AIR = Air(haze="#f0b096", near=2.5, far=60.0, least=0.10, most=0.52, pen=0.42, **_DUSK)
SKY = Sky(colours=("#59639f", "#8f78ae", "#d98fa2", "#f6a886", "#ffcf92"), bottom=504, glow="#ffe6b0", glow_at=(*SUN_AT, 560),
          cloud=("#8f79a8", "#e59f9f", "#ffd9b0"))
# What the pools hold of that sky, by how deep they are: its gold and rose, so
# that the Echoes, who are violet, stay clear in front of them.
WATER = ((0.0, "#f3cba6"), (0.06, "#eebb98"), (0.15, "#e2a190"), (0.30, "#c98a8c"))
HORIZON = "#eeb0a0"

# The open sea under it, by how deep it is, and far out.
SEA = ((0.0, "#f3cba6"), (0.06, "#e6b09c"), (0.15, "#c8949a"), (0.30, "#a37f98"))
DEEP = "#bb8c96"

# The sky as still water shows it: lighter and warmer than overhead, so that
# the Echoes, who are violet, stay clear in front of it.
IN_WATER = replace(SKY, colours=("#8d7fb4", "#c99cba", "#f6b49c", "#ffd29a", "#ffe2ae"))
IN_WATER_STRONG = 1.08


def dusk():
    model.sun(way=(0.06, -0.86, -0.50), energy=2.6, colour="#ffc894", angle=0.05)
    model.sky("#bfaad8", 1.05)
