"""Where Pangrove's hole is cut into the night meadow: its rim, the turf over
it and the roof of its tunnel, in the picture's own units
(apps/client/src/story/world/trail/paint/roots/rim.ts, mound.ts), and the hill
they are cut from."""
import numpy as np

from camera import GROUND, UNIT
from noise import smooth

F = np.float32
MEADOW = 0.60                 # how high the meadow lies over the hall's floor
FOOT, RIDGE = 1.72, 3.40      # where the hill over the hole starts and tops out
WEST = 12.26                  # the hole's west lip
# The hill's back against the sky; its cut edge; the earth's lower edge.
SKYLINE = ((840, 470), (900, 452), (990, 414), (1070, 366), (1150, 304), (1230, 246), (1310, 204), (1400, 178), (1500, 148), (1610, 108), (1700, 64), (1780, 14), (1850, -40), (2050, -120))
CREST = ((1226, 440), (1236, 362), (1252, 318), (1278, 268), (1332, 220), (1410, 182), (1510, 148), (1610, 110), (1700, 66), (1770, 24), (1838, -26), (2050, -120))
ROOF = ((1226, 470), (1236, 352), (1262, 312), (1300, 296), (1370, 288), (1460, 291), (1550, 300), (1640, 314), (1716, 334), (1770, 330), (1822, 262), (1885, 160), (1950, 60), (2020, -40))
# The meadow's broken edge in front of the hole.
EDGE = ((1226, 412), (1226, 466), (1236, 522), (1250, 574), (1270, 632), (1300, 702), (1344, 800))


def high(row, y):
    """How high the point at `y` lies that shows on this row."""
    return (GROUND.row(y) - row) / (UNIT * GROUND.cos)


def line(points, x):
    px, py = np.array(points, F).T
    return np.interp(np.asarray(x, F) * UNIT, px, py)


def hill(x, y):
    """The turf's height: the meadow, and the hill over the hole."""
    top = np.maximum(high(line(SKYLINE, x), RIDGE), MEADOW)
    up = smooth(FOOT, RIDGE, y) - 0.10 * np.clip(y - RIDGE, 0, None)
    return MEADOW + (top - MEADOW) * np.clip(up, 0, 1)


def edge(y):
    """Where the meadow breaks off, in front of the hole."""
    ex, er = np.array(EDGE, F).T
    ey = GROUND.y_at(er, MEADOW)
    return np.interp(np.asarray(y, F), ey[::-1], ex[::-1]) / UNIT


def _face():
    """Where the hill was cut, across: the point of its turf that shows on the
    crest's line, or its ridge."""
    xs = np.arange(WEST, 20.6, 0.04, F)
    ys = np.arange(FOOT, RIDGE + 0.01, 0.02, F)
    x, y = np.meshgrid(xs, ys)
    rows = GROUND.row(y, hill(x, y))
    far = np.where(rows <= line(CREST, xs)[None], y, RIDGE).min(0)
    return xs, np.convolve(np.pad(far, 6, "edge"), np.ones(13) / 13, "valid")


_XS, _YS = _face()


def face(x):
    """How far away the cut stands at x."""
    return np.interp(np.asarray(x, F), _XS, _YS)


def wall(x):
    """How far away the back of the hole stands."""
    return 4.75 + 1.7 * smooth(17.4, 19.4, np.asarray(x, F))


def fall(x):
    """How high the way down lies: it goes down from the meadow to the hall."""
    return MEADOW * smooth(18.6, 12.4, np.asarray(x, F))
