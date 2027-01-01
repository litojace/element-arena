"""Trinket's doorstep: shelves of shiny things, and its costumes behind the
panes it keeps open (promenade-door-trinket)."""
import kit
from glass_town import costumes, door, front
from kinds import THING
from kit import Shape

from promenade_hours import DOORSTEP

from .views import AWAY, K, wall

CURTAIN, OPEN = "#c0ace2", range(9, 14)


def show():
    s = Shape("show", 3)
    middles = [sum(front.pane(i)) / 2 for i in OPEN]
    top, floor = wall(0, front.HEAD - 4)[1], wall(0, front.SILL + 4)[1]
    costumes.rack(s, [wall(u, 0)[0] for u in middles], AWAY + 0.30, top, floor, K)
    for unit, side in ((front.pane(OPEN[0])[0], 1), (front.pane(OPEN[-1])[1], -1)):
        costumes.aside(s, wall(unit, 0)[0], AWAY + 0.12, top, floor, K, side, CURTAIN)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(camera, look_only=False):
    front.pavement(AWAY)
    front.front(wall, K, AWAY, CURTAIN, OPEN, door.hides)
    front.shine(wall, AWAY)
    show()
    door.door(wall, K, AWAY, CURTAIN, (("#b07650", "#754a34"), ("#a66c48", "#754a34"), ("#ba825a", "#7c5038")))
    door.treasures(wall, K, AWAY - 0.06, 2230, 560, 420)
    door.treasures(wall, K, AWAY - 0.06, 1270, 560, 340)
    DOORSTEP.light()
    return camera
