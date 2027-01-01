"""The camp's straw dummy: the trail map's own, with its stitched-on face."""
import math

import trailkit  # noqa: F401
import kit
import model
from kinds import THING
from vale import palette as P
from vale import props

from .parts import flat_foot, tufts

AWAY = 7.9


RAISED = 0.16  # how much longer its pole is than the trail map's


def on_a_longer_pole(mesh):
    """All of it above the struts, lifted: its face is at the cast's height."""
    for v in mesh.vertices:
        if v.co.z > 0.2:
            v.co.z += RAISED
    return mesh


def face(s):
    """Two crossed stitches for eyes and a stitched smile, on the sack."""
    at = lambda x, z: (x, -math.sqrt(max(0.0, 0.112 ** 2 - x * x - ((z - 0.935) / 1.05) ** 2)) - 0.004, z)
    s.use(kit.hue("#4a2d22", worn=0, mottle=0))
    for ex in (-0.043, 0.043):
        for way in (-1, 1):
            s.tube([at(ex - 0.016, 0.930 - way * 0.016), at(ex, 0.930), at(ex + 0.016, 0.930 + way * 0.016)], 0.0042, 6)
    smile = [(x / 10 * 0.048, 0.882 + 0.016 * (x / 10) ** 2) for x in range(-10, 11, 2)]
    s.tube([at(x, z) for x, z in smile], 0.0038, 6)
    for x, z in smile[1:-1:2]:
        s.tube([at(x, z - 0.008), at(x, z + 0.008)], 0.003, 5)


def mound(x0, y0):
    """The earth its pole and struts are stamped into."""
    s = kit.Shape("mound", 4)
    s.use(kit.painted("mound", P.ROAD_LIT, second="#a87c56", mottle=0.25, grain=16, bump=0.7, worn=0.1, vary=0))
    s.ball((0, 0, 0), 1, (0.25, 0.21, 0.065), 4, 0.16)
    for x, y, q in ((-0.20, -0.13, 0.022), (0.13, -0.18, 0.018), (0.23, -0.05, 0.026)):
        s.ball((x, y, 0.01), q, (1.3, 1, 0.8), 2, 0.4)
    kit.stand(flat_foot(s.mesh()), (x0, y0, 0), index=THING)
    tufts([(x0 + 0.25 * math.cos(a), y0 + 0.19 * math.sin(a)) for a in (3.3, 3.7, 5.9, 6.2)], 0.07)


def build(camera, look_only=False):
    x0, y0 = camera.spot(1800, AWAY)
    kit.stand(on_a_longer_pole(flat_foot(props.dummy(1))), (x0, y0, 0), index=THING)
    mound(x0, y0)
    s = kit.Shape("dummy-face", 2)
    face(s)
    kit.stand(s.mesh(), (x0, y0, RAISED), index=THING)
    model.sun()
    model.sky()
    return camera
