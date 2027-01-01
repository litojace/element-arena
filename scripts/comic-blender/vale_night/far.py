"""Far beyond the road by moonlight: the day's own horizon, the Coliseum's
gate open and lamps lit in it."""
import math

import trailkit  # noqa: F401
import kit
import lamps
import things
from kinds import THING
from far_land import GATE_TO_US, build_far
from trails_end.far import HORIZON
from vale.coliseum import GATE
from vale import palette as P
from vale.props import wood

from .light import moonrise
from .views import PANEL

OUT = 2.10                                    # how far from its middle the gate stands
HALF, SPRING, SILL = 0.34, 0.74, 0.16         # the doorway: half as wide, its arch's foot, its step


def doorway(u):
    """How high the arch is, `u` from its middle."""
    return SPRING + math.sqrt(max(0.0, HALF * HALF - u * u))


def open_gate(seed=1):
    """The hall behind the doorway, full of light, and its two leaves swung
    out against the portal's sides. Built looking at -y, turned as the gate is."""
    s = kit.Shape("open-gate", seed)
    s.move((OUT * math.cos(GATE), OUT * math.sin(GATE), 0), (0, 0, GATE + math.pi / 2))
    us = [HALF * (i / 12 - 1) for i in range(25)]
    s.use(things.lantern_glass("#ffcc74", 1.15)).add([(u, -0.065, doorway(u)) for u in us] + [(HALF, -0.065, SILL), (-HALF, -0.065, SILL)], [tuple(range(27))[::-1]])
    for side in (-1, 1):
        for i in range(4):  # a plank at a time, hinge first
            a, b = HALF * i / 4, HALF * (i + 0.94) / 4
            at = lambda d, z: (side * (HALF - 0.03 + 0.16 * d), -0.08 - d, z)
            s.use(wood(i % 2)).sheet([[at(a, SILL), at(b, SILL)], [at(a, doorway(HALF - a)), at(b, doorway(HALF - b))]], smooth=False, both=True)
    return s.mesh()


def light_the_gate(land):
    x, y, _ = land.on(*land.lair)
    size = land.horizon.coliseum[2]
    kit.stand(open_gate(), (x, y, 0.045), size, -GATE_TO_US, THING)
    way = GATE - GATE_TO_US
    lamps.light((x + size * 2.75 * math.cos(way), y + size * 2.75 * math.sin(way), 0.045 + size * 0.55), 11.0, "#ffb95c", 0.12)


def moonlit_flags():
    """The blue cloth, pale in the moonlight: its day's blue is lost against
    the night sky. Named as vale/props.py names it, so the Coliseum takes it."""
    kit.painted("vale-cloth" + P.BLUE_CLOTH, "#b4c6f2", mottle=0.08, grain=50, bump=0.15, worn=0.12, vary=0.02)


def build(camera, look_only=False):
    moonlit_flags()
    small = build_far(PANEL, camera, HORIZON, also=light_the_gate, light=moonrise)
    lamps.kindle()
    return small
