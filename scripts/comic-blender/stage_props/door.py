"""Close by: the jamb of a doorway in Pillarfoot, seen from inside, so in the
shade; the day outside catches its edge."""
import math

import trailkit  # noqa: F401
import kit
import model
from kinds import THING
from stonework import courses, mortar, voussoirs

WALL_AT = 4.0
MIDDLE, SPRING, HALF, BAND = -1.543, 0.89, 0.526, 0.13


def build(camera, look_only=False):
    s = kit.Shape("doorway", 7)

    def way(z):
        r = HALF + BAND * 0.8
        if z > SPRING + r:
            return None
        wide = r if z < SPRING else math.sqrt(r * r - (z - SPRING) ** 2)
        return MIDDLE - wide, MIDDLE + wide

    courses(s, -2.75, MIDDLE + 0.3, -0.1, 1.75, WALL_AT, block=(0.30, 0.135), cut=way, old=lambda x, z: 0.5)
    s.use(mortar()).box((-2.75 + 0.275, WALL_AT + 0.12, 0.8), (0.55 + 0.01, 0.08, 2.0), 0.002)
    voussoirs(s, MIDDLE, SPRING, HALF, WALL_AT, band=BAND, n=17, deep=0.3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    model.sun(way=(-0.62, -0.45, -0.60), energy=3.0)
    model.sky(strength=0.42)
    return camera
