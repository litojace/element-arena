"""What hangs and moves: the curtains and the bunting's flags. Each is a
picture of its own, which the Lobby sways about its top; the cord they hang
on stays with the wall."""
import math

import comickit  # noqa: F401
import bpy
import clouds
import kit
import numpy as np
from kinds import THING
from kit import Shape
from pictures import places
from room import EYE, FOCAL, HORIZON, MIDDLE, WALL, across, on_wall, pin, up

from . import palette as P
from .window import ROD_ENDS, ROD_OUT, ROD_ROW

RED, RED_DEEP = "#cf2f45", "#b32338"
CURTAIN_TOP, CURTAIN_FOOT = 118.0, 350.0
# Its two edges at the rod and at the hem.
CURTAIN = ((194.0, 266.0), (196.0, 303.0))
FLAGS = {"paper": "#f1e6cd", "red": "#d8404f", "ink": "#4b3a44", "gold": "#f1c257", "sky": "#9fd3e8"}
_shared = places("club")
CORD = _shared["cord"]  # its two ends, their row, and how far it sags
FLAG_AT = _shared["flagAt"]
CLOUD = (420.0, 188.0)  # the middle of its foot
FLAG_WIDE, FLAG_TALL = 44.0, 47.0


def curtain(right):
    """Red cloth in soft folds that open toward the hem, a gold braid above
    it; the right one is the left one's mirror."""
    (a0, b0), (a1, b1) = [[sum(ROD_ENDS) - u for u in edge] if right else edge for edge in CURTAIN]
    mid = (a0 + b0) / 2
    s = on_wall("curtain", mid, CURTAIN_TOP, 6, out=ROD_OUT)
    folds, across_, down = 5, 90, 40
    tall = CURTAIN_FOOT - CURTAIN_TOP

    def point(t, v):
        ease = v ** 1.5
        x = (a0 + (a1 - a0) * ease) * (1 - t) + (b0 + (b1 - b0) * ease) * t - mid
        deep = 4.2 + 3.6 * v
        turn = t * folds * math.tau
        fold = deep * math.sin(turn) + 1.6 * math.sin(turn * 0.5 + 2.2 * v)
        hem = 2.6 * math.cos(turn) * v ** 4
        return x + 1.5 * math.cos(turn) * v, fold, -tall * v + hem

    us, vs = np.linspace(0, 1, across_), np.linspace(0, 1, down)
    s.use(P.cloth(RED, RED_DEEP)).sheet([[point(t, v) for t in us] for v in vs][::-1], both=True)
    s.use(P.cloth("#e9bd58"))
    for v in (0.925, 0.945):
        s.tube([(x, y - 1.0, z) for x, y, z in (point(t, v) for t in us)], 1.2, 6)
    s.use(P.cloth(RED_DEEP)).tube([(x, y, z) for x, y, z in (point(t, 0.004) for t in us)], 1.6, 6)
    s.use(P.brass())
    for i in range(folds):  # a ring for every fold: its near half, before the rod
        x, y, z = point((i + 0.75) / folds, 0.0)
        s.tube([(x, -5.6 * math.sin(k * math.pi / 10), 6.0 + 5.6 * math.cos(k * math.pi / 10)) for k in range(11)], 0.95, 7)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def in_the_sun():
    """Where the drawn curtains keep the sun off the floor: boards outside the
    window, which nobody sees. The cloth itself moves, so it lays no shade in
    the room's own picture."""
    s = Shape("sun-stop").use(P.plain("#000000"))
    foot, head = up(CURTAIN_FOOT), up(CURTAIN_TOP)
    for right in (False, True):
        edge = [[sum(ROD_ENDS) - u for u in pair] if right else pair for pair in CURTAIN]
        (a0, b0), (a1, b1) = edge
        ring = [(across(u), z) for u, z in ((a1, foot), (b1, foot), ((b0 + b1) / 2 - (b1 - b0) * 0.146, (foot + head) / 2), (b0, head), (a0, head))]
        s.slab(ring[::-1] if right else ring, WALL + 0.34, WALL + 0.35)
    kit.stand(s.mesh(), (0, 0, 0)).visible_camera = False


def cord_at(u):
    """The row the cord hangs at."""
    t = (u - CORD["x0"]) / (CORD["x1"] - CORD["x0"])
    return CORD["y"] + 4 * CORD["sag"] * t * (1 - t)


def cord():
    """The bunting's cord between its two pins."""
    x0, x1, row = CORD["x0"], CORD["x1"], CORD["y"]
    s = on_wall("cord", 0, 0, out=5)
    s.use(P.cloth("#8a6a52")).tube([(u, 0, -cord_at(u)) for u in np.linspace(x0, x1, 60)], 0.9, 6)
    for u in (x0, x1):
        pin(s, u, row).use(P.brass())
        s.tube([(0, 0, 0), (0, -6, 0)], 1.4, 8)
        s.ball((0, -7, 0), 3.8, (1, 0.7, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def flag(colour, u=FLAG_AT):
    """One flag on the cord, its cloth a little full, its top turned over."""
    s = on_wall("flag", u, cord_at(u), out=5)
    n = 16

    def point(t, v):
        x = (t - 0.5) * FLAG_WIDE * (1 - v)
        return x, -2.0 - 3.2 * math.sin(math.pi * v) * math.cos((t - 0.5) * 2.4) - 1.2 * math.sin(t * 7 + v * 2), -v * FLAG_TALL

    deep = {"#f1e6cd": "#e6d8ba"}.get(colour, colour)
    s.use(P.cloth(colour, deep)).sheet([[point(t, v) for t in np.linspace(0, 1, n)] for v in np.linspace(0, 0.995, n)][::-1], both=True)
    hem = [[(x, y - 1.6, z) for x, y, z in (point(t, v) for t in np.linspace(0, 1, n))] for v in (0.11, 0.0)]
    s.sheet(hem, both=True)
    s.tube([(x, y - 0.6, z) for x, y, z in (point(t, 0.0) for t in np.linspace(0, 1, n))], 1.5, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cloud():
    """The cloud in the window: far off, in the sun, no shade on anything."""
    clouds.cloud(3, 0, 0, 5.0, 17, 0.62)
    puff = bpy.context.scene.collection.objects[-1]
    away = 60.0
    puff.location = ((CLOUD[0] - MIDDLE) / FOCAL * away, away, EYE + (HORIZON - CLOUD[1]) / FOCAL * away)
    puff.scale = (0.72,) * 3
    puff.visible_shadow = puff.visible_diffuse = False
