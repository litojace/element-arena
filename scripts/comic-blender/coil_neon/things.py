"""What stands on the roof: the water tank, the hatch you come up by, two
fans' boxes."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from coilworks.props import ac_unit, water_tank
from kinds import THING
from kit import Shape, hue
from lantern_yard.lamps import glow

from .views import spot

TANK = (300, 648, 356 / 1.31)               # across, its foot's row, its size in the picture's units
FANS = ((1130, 622, 128 / 0.64), (3360, 652, 212 / 0.64))
HATCH = (657, 684, 292)                     # across, its near foot, how wide


def hatch(unit, row, wide):
    """A steel lid thrown back on a brick curb, the stairwell's light in it."""
    x, y, u = spot(unit, row)
    w, deep, high = wide * u, wide * u * 0.80, 0.17
    s = Shape("neon-hatch", 11)
    s.move((x, y + deep / 2, 0))
    brick = hue("#8a4c58", second="#ab6c70", blocks=(0.24, 0.075, "#3c2a42", 0), mottle=0.25, bump=0.5, worn=0.35, vary=0)
    t = 0.10
    for cx, cy, a, b in ((0, -deep / 2 + t / 2, w, t), (0, deep / 2 - t / 2, w, t), (-w / 2 + t / 2, 0, t, deep), (w / 2 - t / 2, 0, t, deep)):
        s.use(brick).box((cx, cy, high / 2 - 0.02), (a, b, high + 0.04), 0.006)
        s.use(P.steel(1)).box((cx, cy, high + 0.012), (a + 0.05, b + 0.05, 0.035), 0.010)
    s.use(P.lit("#ffc56a", 0.55)).box((0, 0, high * 0.45), (w - 2 * t, deep - 2 * t, 0.01), 0)
    s.use(P.iron())                                          # the ladder's two ends
    for side in (-0.13, 0.13):
        s.tube([(side, deep / 2 - t - 0.03, 0.05), (side, deep / 2 - t - 0.03, high + 0.18), (side, deep / 2 + 0.02, high + 0.24)], 0.016, 8)
    tall, lean = 172 * u, 0.13
    s.move((x, y + deep, high + 0.03), (-lean, 0, 0))
    s.use(P.steel(0)).box((0, 0, tall / 2), (w * 0.90, 0.045, tall), 0.012)
    s.use(P.steel(1))
    for z in (0.05, tall - 0.04):
        s.box((0, -0.030, z), (w * 0.86, 0.03, 0.045), 0.006)
    for side in (-1, 1):
        s.box((side * w * 0.42, -0.030, tall / 2), (0.045, 0.03, tall - 0.05), 0.006)
    s.use(P.copper()).tube([(-0.12, -0.03, tall * 0.55), (-0.12, -0.09, tall * 0.55), (0.12, -0.09, tall * 0.55), (0.12, -0.03, tall * 0.55)], 0.015, 8)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    glow((x, y + deep / 2, high + 0.10), 5, "#ffc56a", 0.18)


def stand():
    for mesh, (unit, row, size) in ((water_tank(1), TANK), (ac_unit(1), FANS[0]), (ac_unit(2), FANS[1])):
        x, y, u = spot(unit, row)
        kit.stand(mesh, (x, y + 0.25 * size * u, 0), size * u, index=THING)
    hatch(*HATCH)
