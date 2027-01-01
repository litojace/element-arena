"""The console under the ocean world: a radar in its tower, a long screen, a
desk of buttons, sliders and a lever, and what somebody left on it: a mug, a
note with a heart, a sprout under a glass dome. What its screens show and the
buttons' blinking are the Lobby's own."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import GLASS, LAMP, THING
from mathutils import Matrix
from outlines import disc, heart, rect, side_panel
from pictures import places
from room import light_sits, on_wall

from . import palette as P

_PLACES = places("space")
RADAR, GRAPH, BUTTONS = (_PLACES[k] for k in ("radar", "graph", "buttons"))
MUG_X, SPROUT_X = 325.0, 527.0    # on its top
FOOT = 462.0                      # where the floor shows at its front
DEEP = 34.0                       # how far it stands out from the wall
TOP = 384.0
FRONT = DEEP + 4                  # its screens and buttons, which the Lobby lights, show where they are built


def _here(name, seed=1):
    s = on_wall(name, 0, FOOT, seed, out=FRONT)
    s.m = s.m @ Matrix.Translation((0, FRONT, 0))
    return s


def _z(row):
    return FOOT - row


def body():
    s = _here("console")
    s.use(P.dark_steel()).box((434, -DEEP / 2, 5), (250, DEEP - 4, 10), 1)
    s.use(P.hull(1))
    # Its front leans back from the desk's edge up to the screen's top.
    side_panel(s, [(-DEEP, 10), (-DEEP, _z(432)), (-DEEP + 9, _z(426)), (-DEEP + 15, _z(TOP)), (0, _z(TOP)), (0, 10)], 302, 560)
    s.use(P.steel()).box((431, -DEEP / 2 + 7, _z(TOP) + 2), (264, DEEP - 12, 5), 1.4)
    s.use(P.dark_steel()).box((431, -DEEP - 1, _z(445)), (254, 6, 29), 1.6)  # the desk's own front
    s.use(P.steel()).box((431, -DEEP - 2, _z(430)), (266, 12, 5), 1.4)
    x, z, w, h = GRAPH["x"] + GRAPH["w"] / 2, _z(GRAPH["y"] + GRAPH["h"] / 2), GRAPH["w"], GRAPH["h"]
    s.use(P.dark_steel()).box((x, -DEEP + 10, z), (w + 12, 10, h + 10), 1.5)
    s.use(P.black_glass("#0d3330")).box((x, -DEEP + 5, z), (w, 3, h), 0.5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def radar():
    s = _here("radar", 2)
    x, z, r = RADAR["x"], _z(RADAR["y"]), RADAR["r"]
    s.use(P.dark_steel()).box((x, -DEEP / 2, 5), (56, DEEP - 2, 10), 1)
    s.use(P.hull(2)).box((x, -DEEP / 2, (z + 34 + 10) / 2), (60, DEEP, z + 34 - 10), 3)
    s.use(P.steel()).box((x, -DEEP / 2, z + 35), (64, DEEP + 2, 5), 1.5)
    s.use(P.steel()).tube([(x + (r + 2.5) * math.cos(a), -DEEP - 1, z + (r + 2.5) * math.sin(a)) for a in np.linspace(0, math.tau, 49)], 2.6, 10)
    s.use(P.black_glass("#0d3b33")).slab(disc(r + 1, x, z, 48), -DEEP - 1.5, -DEEP + 1)
    light_sits(s, (x, -DEEP - 1.5, z), RADAR, "radar")
    s.use(P.black_glass("#20244a")).box((x, -DEEP - 0.4, z - 45), (42, 3, 22), 0.5)
    s.use(P.steel())
    for k in range(4):
        s.box((x, -DEEP - 2, z - 53 + 5.6 * k), (42, 2.4, 2), 0.4)
    s.use(P.dark_steel()).box((x, -DEEP - 0.6, z - 74), (36, 2.6, 16), 0.8)
    for k, colour in enumerate((P.MINT, P.GOLD, P.HOT)):
        s.use(P.shining(colour, 0.7)).ball((x - 10 + 10 * k, -DEEP - 2.4, z - 74), 2.6, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def controls():
    """Dark while the Lobby doesn't light them."""
    s = _here("controls", 3)
    y = -DEEP - 4.5
    for colour, places_ in (("#a8323f", BUTTONS["hot"]), ("#b58c3a", BUTTONS["gold"]), ("#4f9d84", BUTTONS["mint"])):
        for u, row in places_:
            light_sits(s, (u, y - 3, _z(row)), {"x": u, "y": row}, "button")
            s.use(P.steel()).tube([(u, y + 1.5, _z(row)), (u, y - 0.6, _z(row))], 5.8, 20)
            s.use(P.plain(colour, rough=0.3, worn=0)).ball((u, y - 0.5, _z(row)), 4.4, (1, 0.6, 1), 3)
    for k, at in enumerate((0.30, 0.66, 0.45)):  # the sliders
        u = 402 + 20 * k
        s.use(P.black_glass()).box((u, y + 1, _z(446)), (3.4, 2, 20), 0.4)
        s.use(P.enamel()).box((u, y - 1.5, _z(456) + 20 * at), (11, 5, 5.4), 1.4)
    s.use(P.black_glass()).box((470, y + 1, _z(446)), (20, 2, 20), 1)  # the lever
    s.use(P.steel()).tube([(470, y, _z(449)), (476, y - 12, _z(433))], 2.2, 10)
    s.use(P.plain(P.HOT, rough=0.3)).ball((477, y - 14, _z(430)), 6.4, n=3)
    s.use(P.steel()).tube([(510, y + 1, _z(446)), (510, y - 3, _z(446))], 8.5, 28)  # a dial
    s.use(P.dark_steel()).tube([(510, y - 2, _z(446)), (510, y - 5, _z(446))], 7.0, 28)
    s.use(P.plain(P.GOLD, worn=0)).box((512.4, y - 5.4, _z(446) + 2.4), (6.5, 1.2, 1.8), 0.3, (0, -0.78, 0))
    for k in range(3):
        s.use(P.shining((P.SKY, P.GOLD, P.PINK)[k], 0.8)).box((534 + 9 * k, y - 0.2, _z(440)), (5, 2, 5), 0.6)
    s.use(P.black_glass("#20244a")).box((543, y + 0.6, _z(452)), (26, 2, 8), 0.5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def left_on_it():
    s = _here("left-on-it", 4)
    top, y = _z(TOP) + 4.5, -DEEP / 2 + 6
    x = MUG_X
    light_sits(s, (x, y, top + 22), _PLACES["mug"], "mug")
    s.use(P.enamel()).lathe([(9, 0), (10.5, 2), (10.5, 20), (9.4, 20), (9.0, 15)], 32, (x, y, top), close=False)
    s.tube([(x + 10, y, top + 16), (x + 17, y, top + 15), (x + 17, y, top + 7), (x + 10, y, top + 5)], 1.7, 10)
    s.use(P.plain(P.GOLD, worn=0)).lathe([(10.7, 12), (10.8, 12.2), (10.8, 15.8), (10.7, 16)], 32, (x, y, top), close=False)
    s.use(P.plain("#6b4230", rough=0.3)).lathe([(9.2, 16.5), (0.1, 16.5)], 24, (x, y, top), close=False)
    s.use(P.plain(P.PINK, worn=0)).slab([(a * 0.99 + b * 0.10 + 512, b * 0.99 - a * 0.10 + _z(411)) for a, b in rect(25, 23)], -DEEP + 1.4, -DEEP + 2.2)
    s.use(P.plain("#8c2f5c", worn=0)).slab(heart(6, 512, _z(411)), -DEEP + 0.6, -DEEP + 1.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    _sprout(top, y)


def _sprout(top, y):
    """Under its dome, on a lit foot."""
    x = SPROUT_X
    s = _here("sprout", 5)
    light_sits(s, (x, y, top + 26), _PLACES["sprout"], "sprout", 4)
    s.use(P.dark_steel()).lathe([(22, 0), (22, 4), (20, 6)], 40, (x, y, top))
    s.use(P.shining("#ffd98c", 0.9)).lathe([(20.5, 4.4), (22.3, 4.0), (22.3, 2.6), (20.5, 2.2)], 40, (x, y, top), close=False)
    s.use(P.plain("#c9744e", second="#b3623f")).lathe([(7, 6), (9, 15), (9.6, 15), (9.6, 17), (8, 17)], 24, (x, y, top))
    s.use(P.plain("#4c3529", worn=0)).lathe([(8.2, 16.2), (0.1, 16.8)], 20, (x, y, top), close=False)
    s.use(P.leaf()).tube([(x, y, top + 16), (x + 0.6, y, top + 24), (x, y, top + 31)], 1.2, 8)
    for side, z, big in ((-1, 27, 7.5), (1, 24, 6.5), (-0.35, 33, 5.5), (0.6, 32.5, 5.5)):
        s.use(P.leaf(1)).ball((x + side * big * 0.95, y - 1, top + z + 1.5), 1, (big, 2.6, big * 0.52), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)
    s = _here("dome", 6)
    s.use(clear()).lathe([(19, 5)] + [(19 * math.cos(a), 24 + 21 * math.sin(a)) for a in np.linspace(0, math.pi / 2 - 0.02, 14)], 48, (x, y, top), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=GLASS)


def clear():
    return P.clear_glass("#dff4ff")


def build():
    for thing in (body, radar, controls, left_on_it):
        thing()
