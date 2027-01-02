"""Rows of the town's houses, stood where the picture has them."""
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from coilworks.town import town_house
from kinds import THING
from lantern_yard.lamps import glow

GLASS = P.lit("#ffb86e", 0.92)          # lamplight behind a curtain: no lemon yellow in the night's air
FRONT = 0.31                 # a kit house's front wall, before its middle
WIDE = 0.94
DOORS = {"west": ("#4a6ec0", "#6c8cd8"), "east": ("#cf9c36", "#e6bd5c")}
STRIPES = {"west": "#5f86d8", "east": "#e8b64a"}


@dataclass(frozen=True)
class House:
    """`unit`, `row`: the foot of its front wall; `s`: how wide it shows."""
    unit: float
    row: float
    s: float
    floors: int
    roof: str
    wall: str
    side: str
    seed: int
    metal: str = "copper"


def stand(h, camera, power, light=True):
    """`light`: its windows also shine on the ground before it."""
    away = camera.away_at(h.row)
    k = h.s * away / camera.focal / WIDE
    x, y = camera.spot(h.unit, away)
    lit = h.side in power
    kit.stand(town_house(h.seed, h.floors, h.roof, h.wall, lit, h.metal, DOORS[h.side], STRIPES[h.side], GLASS, closed=True), (x, y + FRONT * k, 0), k, index=THING)
    if lit and light:
        glow((x, y - 0.42 * k, 0.36 * k), 5.5 * k * k, "#ffb066", 0.22 * k)
