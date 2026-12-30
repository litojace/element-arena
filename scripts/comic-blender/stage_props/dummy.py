"""The camp's straw dummy: the trail map's own, with its stitched-on face."""
import math

import trailkit  # noqa: F401
import kit
import model
from kinds import THING
from vale import props

AWAY = 7.7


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


def build(camera, look_only=False):
    x0, y0 = camera.spot(1800, AWAY)
    kit.stand(props.dummy(1), (x0, y0, 0), index=THING)
    s = kit.Shape("dummy-face", 2)
    face(s)
    kit.stand(s.mesh(), (x0, y0, 0), index=THING)
    model.sun()
    model.sky()
    return camera
