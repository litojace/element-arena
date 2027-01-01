"""The portholes' rims, each opening where and as big as the Lobby cuts its
view: a bolted steel flange round a darker collar that widens
behind it, so that from no side its inside hides the view. Glass, stars and worlds are the Lobby's."""
import math

import comickit  # noqa: F401
import kit
from kinds import THING
from mathutils import Matrix
from outlines import turned
from pictures import places
from room import on_wall

from . import palette as P

NARROWEST = 10.0  # how far before the wall a rim's opening is at its smallest


def rim(port):
    r = port["r"]
    s = on_wall("port", port["x"], port["y"], 2, out=NARROWEST)
    s.m = s.m @ Matrix.Translation((0, NARROWEST, 0))
    s.use(P.steel()).add(*turned([(r + 25, 1), (r + 25, -7), (r + 22, -10), (r + 9, -10), (r + 7, -8)], 128), True)
    s.use(P.dark_steel()).add(*turned([(r + 8, -7), (r + 6, -13), (r + 2, -13), (r, -10), (r + 14, 6)], 128), True)
    n = 12 if r > 70 else 10
    for k in range(n):
        a = (k + 0.5) * math.tau / n
        x, z = (r + 16) * math.cos(a), (r + 16) * math.sin(a)
        s.use(P.dark_steel()).ball((x, -9.5, z), 5.4, (1, 0.35, 1), 3)
        s.use(P.steel()).ball((x, -11, z), 3.8, (1, 0.6, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for port in places("space")["ports"]:
        rim(port)
