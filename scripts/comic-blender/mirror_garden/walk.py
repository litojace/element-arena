"""The walk (mirror-garden): a tall hedge on the left for the rainbow to lie
on, low hedges behind the cast, mirrors and topiary along the lawn's curb. The
mirror you turn stands nearest."""
from promenade_hours import GARDEN

from . import ground, hedges, mirrors
from .views import PANEL

WALL = (-260, 1330, 652, 390)               # from, to, its foot's row, how tall it shows
LOW = ((1470, 1930, 648, 74), (2040, 2520, 648, 74), (2760, 3800, 652, 118))
BEYOND = ((1530, 300), (2560, 290), (2830, 340), (3170, 370), (3420, 330))
MIRRORS = ((1436, 672, 330, 0.16), (1986, 660, 268, -0.14), (3190, 700, 458, -0.16), (2640, 742, 552, -0.13))
SHRUBS = ((190, 716, 300, "cone"), (1290, 716, 270, "balls"), (2400, 690, 210, "balls"), (2940, 724, 300, "cone"), (3440, 730, 300, "balls"))


def build(camera, look_only=False):
    ground.gravel(PANEL, 905, 708, 2600)
    ground.lawn(PANEL, 706, 596)
    ground.curb(PANEL, 706)
    hedges.cypresses(PANEL, BEYOND, 632)
    hedges.wall(PANEL, *WALL, cornice=15, seed=63)
    hedges.pilasters(PANEL, (-20, 430, 880, 1248), 652, 352)
    for i, low in enumerate(LOW):
        hedges.wall(PANEL, *low, deep=0.5, seed=70 + i)
    for i, (unit, row, tall, turn) in enumerate(MIRRORS):
        mirrors.stand(PANEL, unit, row, tall, turn, i)
    for i, shrub in enumerate(SHRUBS):
        hedges.clipped(PANEL, *shrub, i)
    hedges.bed(PANEL, -40, 1230, 700, 58, 330, seed=5)
    GARDEN.light()
    return camera
