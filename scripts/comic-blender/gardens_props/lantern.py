"""The jetty's stone lantern near the eye, out, a flat stone on its top for a
pot to stand on (paint/gardens-close.ts STONE, capstone)."""
import trailkit  # noqa: F401
import kit
from gardens.masonry import stone, stone_lantern
from gardens_moon import moonlight
from kinds import THING
from kit import Shape

from .views import EASELS

E = EASELS["lantern"]
FOOT, TALL = 760, 640   # it goes on below the picture
WAS = 0.665             # how tall masonry's is


def stand(lit):
    x, y, z = E.at(500, FOOT)
    u = E.px()
    s = Shape("near-lantern", 3)
    stone_lantern(s, (x, y, z), TALL * u / WAS, lit)
    for n, (low, high, half) in enumerate(((0.924, 0.980, 0.105), (0.980, 1.035, 0.142))):
        s.use(stone(n)).box((x, y, z + (low + high) / 2 * TALL * u), (2 * half * TALL * u, 1.7 * half * TALL * u, (high - low) * TALL * u), 0.008, (0, 0, 0.05 * (1 - 2 * n)))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    return x, y, z + 0.60 * TALL * u


def night():
    moonlight(way=(0.42, 0.55, -0.72), strong=1.3, sky_strong=0.50)


def build(camera, look_only=False):
    stand(False)
    night()
    return E.camera
