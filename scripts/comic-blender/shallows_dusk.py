"""Pearlwater Shallows as the sun goes down behind the idol (chapter 2, the
marsh to the court): light from low ahead of us, every shade toward us
(backdrops/shallows-ground.ts, DUSK_SUN)."""
import trailkit  # noqa: F401
import model
from paint import Air, Sky

SUN_AT = (1685, 460)  # where it shows, in the picture's units

_DUSK = dict(lift="#0c0612", warm="#ffecd8", sun=(0.24, 0.12, 0.01), shade=(0.03, 0.0, 0.06), rich=1.05, ink=(0.115, 0.060, 0.090))
NEAR_AIR = Air(haze="#f0b39c", near=11.0, far=60.0, least=0.03, most=0.50, pen=0.85, **_DUSK)
SKY = Sky(colours=("#59639f", "#8f78ae", "#d98fa2", "#f6a886", "#ffcf92"), bottom=504, glow="#ffe6b0", glow_at=(*SUN_AT, 560),
          cloud=("#8f79a8", "#e59f9f", "#ffd9b0"))
# What the pools hold of that sky, by how deep they are.
WATER = ((0.0, "#e8b9a4"), (0.06, "#c99bab"), (0.15, "#a184ae"), (0.30, "#7f73a6"))
HORIZON = "#eeb0a0"


def dusk():
    model.sun(way=(0.06, -0.86, -0.50), energy=2.6, colour="#ffc894", angle=0.05)
    model.sky("#bfaad8", 1.05)
# The open sea under it, by how deep it is, and far out.
SEA = ((0.0, "#f0c4a6"), (0.06, "#d9a5a4"), (0.15, "#b088a6"), (0.30, "#8b739f"))
DEEP = "#a98199"
FAR_AIR = Air(haze="#f0b096", near=2.5, far=60.0, least=0.10, most=0.52, pen=0.42, **_DUSK)
