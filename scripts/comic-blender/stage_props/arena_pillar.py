"""The arena's pillar that gets hit: a whole column, cracked on its west side."""
import math

import trailkit  # noqa: F401
import kit
import model
from kinds import THING
from vale import props

from arena.plan import WAY

from .parts import crack

AWAY, TALL = 9.1, 1.62


def build(camera, look_only=False):
    x0, y0 = camera.spot(1800, AWAY)
    s = kit.Shape("hit-pillar", 5)
    props.pillar(s, TALL)
    kit.stand(s.mesh(), (x0, y0, 0), index=THING)
    c = kit.Shape("hit", 6)
    c.use(kit.hue("#5a4030", worn=0, mottle=0))

    def on(x, z):
        r = 0.205 * (1 - 0.14 * z / TALL) - 0.002  # sunk in the stone, so it throws no shadow
        return x, -math.sqrt(max(0.0, r * r - x * x)), z

    hit = (-0.150, 0.86)
    for way in (((-0.10, 0.93), (-0.085, 1.06), (-0.02, 1.13), (0.00, 1.26), (0.05, 1.36)), ((-0.06, 0.88), (0.02, 0.95), (0.10, 0.99)), ((-0.10, 0.79), (-0.06, 0.70), (0.01, 0.67), (0.05, 0.58))):
        crack(c, [on(*p) for p in (hit, *way)], 0.011)
    kit.stand(c.mesh(), (x0, y0, 0), index=THING)
    model.sun(way=WAY)
    model.sky()
    return camera
