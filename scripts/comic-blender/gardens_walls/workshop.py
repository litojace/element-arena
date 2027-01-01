"""The Lantern Workshop's long white wall by moonlight, its middle left clear
for a shadow to be on (gardens-workshop)."""
import trailkit  # noqa: F401
from gardens import palette as P
from kit import Shape, hue

import kit
from kinds import LITTLE

from . import front

POSTS = (250, 930, 2670, 3350)
# Lanterns nobody has finished: across, how big, their paper (none: only ribs).
LANTERNS = ((1010, 40, "#a9a2d2"), (1140, 38, None), (1277, 46, "#a08fd0"), (1397, 43, "#6d6cc4"), (2220, 36, "#6f70c8"), (2358, 46, None), (2480, 36, "#9ea3dc"), (2614, 44, "#a17cb8"))


def tufts():
    """Grass in the joint at the wall's foot, none where the shadow is."""
    s = Shape("wall-tufts", 7)
    r = s.rnd
    for _ in range(46):
        unit = r.uniform(0, 3600)
        if abs(unit - 1800) < 420:
            continue
        x = front.to(unit)
        for _ in range(7):
            u, tall = x + r.gauss(0, 0.025), r.uniform(0.05, 0.15)
            lean = r.uniform(-0.05, 0.05)
            s.use(hue(r.choice(("#4f7a62", "#6a9474", "#3f6456")), worn=0, vary=0)).tube([(u, front.AWAY - 0.12, -0.01), (u + lean * 0.4, front.AWAY - 0.13, tall * 0.6), (u + lean, front.AWAY - 0.15, tall)], [0.008, 0.006, 0.001], 4)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def build(camera, look_only=False):
    front.paving()
    s = Shape("workshop-wall", 5)
    front.plaster(s, "#c9bce4", "#e2d9f2")
    for unit in POSTS:
        front.post(s, unit, 40)
    front.beam(s, 672, 48)
    front.beam(s, 26, 34)
    front.eaves(s)
    for unit, r, paper in LANTERNS:
        front.paper(s, unit, 62, r, paper or P.WALL, bare=paper is None)
    tufts()
    front.finish(s)
    return camera
