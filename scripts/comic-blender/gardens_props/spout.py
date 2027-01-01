"""A teapot so near that only its shoulder and its spout are in the panel."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape

from .teaware import by_the_lamp, teapot
from .views import EASELS

E = EASELS["spout"]


def build(camera, look_only=False):
    s = Shape("near-pot", 7)
    teapot(s, E.at(290, 548), 268 * E.px(), "water")
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    by_the_lamp(E, 1100, 0, 5.0)
    return E.camera
