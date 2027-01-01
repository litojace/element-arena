"""The forecourt's air: Trail's End's sun and sky, the wall a little pale."""
from dataclasses import replace

from trails_end.air import AIR as VALE, SKY  # noqa: F401

from .plan import BOX

_wall = replace(VALE["mid"], near=8.0, far=40.0, least=0.08, most=0.40)
_dark = replace(VALE["near"], sun=(0.0, 0.0, 0.0), lift="#0a0608", warm="#ffe9c8")
AIR = {"wall": _wall, "slab": replace(_wall, least=0.10), "inside": _dark}
SETTLE = {}
# Layers with the sky behind them, and the box where one is open instead: the
# gate's own pictures show there, behind the wall.
SKIED = {"wall": BOX}
