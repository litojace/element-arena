"""The same cup on its side in what ran out of it (gardens-cup-spilt): it rests
on its rim and its belly, so its mouth looks a little up at us."""
import math

import trailkit  # noqa: F401
import kit
from kinds import LITTLE, THING
from kit import Shape
from mathutils import Matrix

from . import cup, table
from .views import UNIT, lay, on, out

MOUTH = (1716, 452)  # the middle of its mouth
ROLL = math.radians(6)
LEAN = math.radians(17)
PUDDLE = (1345, 520, 430, 170)


def build(camera, look_only=False):
    table.boards()
    unit = UNIT * 0.93
    s = Shape("cup", 5)
    cup.cup(s, unit)
    o = lay(s, THING)
    # Its axis from standing to lying, its foot to the right, its mouth raised.
    lying = Matrix.Rotation(ROLL, 4, "Z") @ Matrix.Rotation(-(math.pi / 2 - LEAN), 4, "Y") @ Matrix.Translation((0, 0, -cup.HIGH * unit))
    low = min((lying @ v.co).z for v in o.data.vertices)
    x, y, _ = on(*MOUTH)
    up = Matrix.Translation(out((0, 0, 0))) @ Matrix.Rotation(math.pi / 2, 4, "X")
    o.matrix_world = up @ Matrix.Translation((x, y, -low)) @ lying
    left = kit.stand(cup.left_in_it(unit), (0, 0, 0), index=LITTLE)
    left.matrix_world = o.matrix_world
    unit = UNIT
    px, py, _ = on(*PUDDLE[:2])
    t = kit.stand(cup.puddle(unit, *PUDDLE[2:]), (0, 0, 0), index=LITTLE)
    t.matrix_world = up @ Matrix.Translation((px, py, 0))
    table.lamp_seen((-1.35, 0.35, 1.5), 0.30, 0.42)
    table.light()
    return camera
