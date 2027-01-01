"""What hangs on the bridge's wall: the crest on the room's axis, the airlock
door with its lamp and keypad, a star map, a helmet on its hook, two oxygen
tanks, a red aid locker and a rack of greens under a pink lamp."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from outlines import disc, frame, heart, rect, star, turned
from pictures import places
from room import light_sits, on_wall

from . import palette as P
from .shapes import hazard, pillow

_PLACES = places("space")
CREST, DOOR, MAP, ALARM = (_PLACES[k] for k in ("crest", "door", "map", "alarm"))
DOOR_HEAD, DOOR_FOOT, SIGN = 146.0, 460.0, 167.0
AID_LOCKER = -278.0, 238.0
HELMET, TANKS = (1342.0, 306.0), (1452.0, 1504.0)
RACK = (-119.0, 250.0)


def crest():
    """A winged star: a steel six-sided shield, three feathers to each side."""
    s = on_wall("crest", CREST["x"], CREST["y"])
    six = lambda r: [(r * math.sin(k * math.tau / 6), r * math.cos(k * math.tau / 6)) for k in range(6)][::-1]
    for side in (-1, 1):
        for k, (long, z, lean) in enumerate(((62, 9, 0.20), (52, -2, 0.10), (40, -12, 0.0))):
            s.use(P.steel() if k % 2 == 0 else P.enamel("#d6dcf0", "#bfc6e0"))
            tip = long + 22, z + long * lean
            ring = [(18, z - 6), (tip[0] - 9, tip[1] - 5.5), (tip[0], tip[1] + 3.5), (18, z + 6)]
            s.slab([(side * x, v) for x, v in ring][::side], -5 - 1.5 * k, 0)
    s.use(P.dark_steel()).slab(six(33), -9, 0)
    s.use(P.plain(P.GOLD, second="#d69f38", rough=0.35, worn=0.3)).slab(six(30.5), -11, -8)
    s.use(P.plain("#3b3f78", second="#333768", worn=0)).slab(six(26), -12.5, -10)
    s.use(P.plain(P.GOLD, second="#e0a83e", rough=0.3, worn=0.3, glow=0.25)).slab(star(18, 0, -0.6), -16, -11)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def door():
    x = DOOR["x"]
    s = on_wall("door", x, DOOR_FOOT, 2)
    tall = DOOR_FOOT - DOOR_HEAD
    for side in (-1, 1):
        _upright_hazard(s, side * 85, tall)
    hazard(s, -93, 93, tall - 2, tall + 14, -14, 0, P.plain(P.GOLD, worn=0.2), P.plain("#2b2c48", worn=0.1))
    # Deep enough to hide the wall's light strip in the gaps round the leaves.
    s.use(P.seam()).box((0, -4.3, tall / 2), (168, 8.6, tall - 2), 0)
    for side in (-1, 1):
        s.use(P.hull(2)).box((side * 38, -5, tall / 2), (74, 8, tall - 6), 2)
        s.use(P.hull(0))
        for z, high in ((36, 52), (254, 60)):
            s.box((side * 38, -10, z), (56, 4, high), 2)
        s.use(P.steel()).box((side * 9, -12, 108), (5, 7, 54), 1.6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("door-window", x, DOOR_FOOT - 178, 3)
    s.use(P.steel()).add(*turned([(44, -8), (44, -14), (40, -17), (34, -17), (32, -13), (32, -9)], 72), True)
    for k in range(8):
        a = (k + 0.5) * math.tau / 8
        s.ball((39 * math.cos(a), -17, 39 * math.sin(a)), 2.2, (1, 0.6, 1), 2)
    s.use(P.plain("#8fd0f0", second="#70b6e0", glow=0.35, rough=0.1, worn=0)).slab(disc(33, n=56), -11, -9)
    s.use(P.plain("#dff4ff", glow=0.5, worn=0)).slab([(-20, 2), (-8, 20), (-1, 23), (-22, -6)], -11.6, -10.8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("stickers", x, DOOR_FOOT, 4)
    s.use(P.plain(P.GOLD, worn=0)).slab(star(12, -44, 96), -9.8, -8.8)
    s.use(P.plain(P.PINK, worn=0)).slab(heart(9, 42, 98), -9.8, -8.8)
    s.use(P.dark_steel()).box((0, -16, DOOR_FOOT - SIGN), (52, 14, 15), 3)
    s.use(P.plain("#3f8f78", rough=0.3, worn=0)).box((0, -24, DOOR_FOOT - SIGN), (40, 5, 8), 2)
    light_sits(s, (0, -26.5, DOOR_FOOT - SIGN), DOOR["sign"], "door sign")
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _upright_hazard(s, x, tall):
    """The stripes of the door's jamb."""
    gold, black = P.plain(P.GOLD, worn=0.2), P.plain("#2b2c48", worn=0.1)
    s.use(black).box((x, -7, tall / 2), (16, 14, tall), 0.8)
    s.use(gold)
    z = -8.0
    while z < tall:
        ring = [(x - 7.6, max(0.5, min(tall - 2, v0))) if left else (x + 7.6, max(0.5, min(tall - 2, v0))) for left, v0 in ((True, z), (False, z + 15), (False, z + 26), (True, z + 11))]
        s.slab(ring, -14.6, -13.8)
        z += 22


def keypad():
    s = on_wall("keypad", 211, 320, 5)
    s.use(P.dark_steel()).box((0, -4, 0), (30, 8, 54), 2)
    s.use(P.shining("#7fe8c0", 0.8)).box((0, -8.4, 16), (20, 1.6, 11), 0.6)
    s.use(P.enamel())
    for i in range(3):
        for j in range(3):
            s.box((-7 + 7 * i, -8.6, 2 - 8 * j), (5, 2, 5.4), 0.7)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def star_map():
    """A route from a little world to a big one; the ship is on its way."""
    s = on_wall("star-map", MAP["x"], MAP["y"], 6)
    frame(s, 132, 90, 7, 7, P.dark_steel())
    s.use(P.black_glass("#16264f")).box((0, -2, 0), (122, 3, 80), 0.5)
    r = np.random.default_rng(4)
    s.use(P.shining("#dfeaff", 0.9))
    for _ in range(26):
        s.ball((r.uniform(-56, 56), -3.8, r.uniform(-35, 35)), r.uniform(0.5, 1.3), n=1)
    s.use(P.shining("#35508f", 0.5))
    for q in (18, 29):
        s.tube([(28 + q * math.cos(a), -3.8, 8 + 0.55 * q * math.sin(a)) for a in np.linspace(0, math.tau, 49)], 0.5, 5)
    s.use(P.shining("#f0c25a", 0.9)).ball((28, -4, 8), 10, (1, 0.3, 1), 3)
    s.use(P.shining("#7cc8f4", 0.9)).ball((-42, -4, -20), 6, (1, 0.3, 1), 3)
    s.use(P.shining(P.MINT, 1.0))
    for t in np.linspace(0.06, 0.94, 11):
        s.ball((-42 + 62 * t, -4.2, -20 + 24 * t + 15 * math.sin(math.pi * t)), 1.4, n=2)
    s.use(P.shining("#ffffff", 1.0)).slab([(-20, 6), (-6, 9.5), (-17, 15.5), (-16, 10)], -5, -3.4)
    s.use(P.steel())
    for x in (-61.5, 61.5):
        for z in (-40.5, 40.5):
            s.ball((x, -7, z), 2, (1, 0.6, 1), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def helmet():
    """By its strap on a hook."""
    s = on_wall("hook", *HELMET, 7)
    s.use(P.steel()).box((0, -2, 62), (22, 5, 16), 1.5).tube([(0, -4, 64), (0, -16, 62), (0, -22, 57), (0, -24, 62)], 2.2, 10)
    s.use(P.cloth("#39407a")).tube([(-20, -20, 32), (-12, -20, 50), (0, -20, 58), (12, -20, 50), (20, -20, 32)], 2.0, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("helmet", *HELMET, 8, out=26)
    s.use(P.enamel())
    pillow(s, (0, 0, 4), (42, 32, 38), 0.85, 56)
    s.use(P.steel())
    pillow(s, (0, -20, 3), (33, 15, 25), 0.7, 48)
    s.use(P.plain("#f2b93c", second="#c97f2b", rough=0.12, worn=0, metal=0.3))
    pillow(s, (0, -23, 3), (30, 14, 22), 0.7, 48)
    s.use(P.plain("#fff3cf", glow=0.6, worn=0)).tube([(-20, -34.5, 10), (-15, -35.5, 15.5), (-7, -36.6, 18)], 1.9, 8)
    s.use(P.dark_steel()).lathe([(27, -40), (30, -38), (30, -32), (26, -28)], 48)
    s.use(P.plain(P.HOT, rough=0.3))
    for side in (-1, 1):
        s.tube([(side * 38, -2, 2), (side * 45, -2, 2)], 8.5, 24)
    s.use(P.plain(P.GOLD, worn=0)).tube([(0, -16, 41), (0, 12, 42)], 3.4, 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def tanks():
    """Strapped to the wall, standing on the deck."""
    for k, (u, colour, deep) in enumerate(((TANKS[0], "#d8394b", "#b92a3c"), (TANKS[1], P.CREAM, "#e0d4bf"))):
        s = on_wall("tank", u, 462, 9 + k, out=25)
        s.use(P.dark_steel()).lathe([(23, 0), (23, 7), (21, 9)], 40)
        s.use(P.enamel(colour, deep)).lathe([(21, 8), (21.5, 12), (21.5, 158)] + [(21.5 * math.cos(a), 158 + 20 * math.sin(a)) for a in np.linspace(0.1, 1.45, 10)], 48)
        s.use(P.enamel(P.CREAM) if k == 0 else P.plain(P.GOLD, worn=0.1)).lathe([(21.9, 128), (21.9, 138)], 48, close=False)
        s.use(P.steel()).lathe([(8, 176), (8, 184), (5, 186), (5, 196)], 24).tube([(-11, 0, 196), (11, 0, 196)], 3.4, 12)
        s.ball((0, 0, 200), 5, n=3)
        s.use(P.steel()).tube([(0, -19, 104), (0, -25, 104)], 11, 32)
        s.use(P.enamel()).tube([(0, -24, 104), (0, -25.6, 104)], 9, 32)
        s.use(P.plain(P.HOT, worn=0)).box((2.4, -26.2, 106.4), (8, 1, 1.5), 0.2, (0, -0.8, 0))
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("straps", sum(TANKS) / 2, 0, 12, out=25)
    for row in (330, 424):
        s.use(P.dark_steel()).box((0, -24, -row), (106, 4, 12), 1)
        for side in (-1, 1):
            s.box((side * 53, 0, -row), (5, 50, 12), 1)
            s.box((side * 60, 23, -row), (18, 5, 16), 1)
        s.use(P.brass()).box((0, -27, -row), (16, 4, 16), 1.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def aid_locker():
    s = on_wall("aid-locker", *AID_LOCKER, 13)
    s.use(P.plain("#b92a3c", worn=0.2)).box((0, -9, 0), (104, 18, 112), 3)
    s.use(P.plain(P.HOT, second="#c9303f", worn=0.25)).box((0, -19, 0), (92, 4, 100), 3)
    s.use(P.enamel())
    s.slab([(-7, -24), (7, -24), (7, -7), (24, -7), (24, 7), (7, 7), (7, 24), (-7, 24), (-7, 7), (-24, 7), (-24, -7), (-7, -7)], -23, -20.5)
    s.use(P.steel()).box((39, -24, 0), (5, 7, 26), 1.5)
    for z in (-34, 34):
        s.box((-46, -19, z), (7, 8, 16), 1.5)
    s.use(P.dark_steel()).lathe([(9, 56), (9, 61), (6, 62)], 28, (0, -9, 0))
    s.use(P.plain("#a07a30", rough=0.3, worn=0)).lathe([(6, 62), (6.5, 66), (5, 71), (0.5, 73.5)], 28, (0, -9, 0))
    light_sits(s, (0, -9, 67), ALARM, "alarm")
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def greens():
    """Two shelves of sprouts in a steel rack, a pink lamp under each top."""
    s = on_wall("greens", *RACK, 14)
    s.use(P.dark_steel()).box((0, -1, 0), (136, 4, 148), 1.5)
    s.use(P.steel())
    for side in (-1, 1):
        s.box((side * 67, -17, 0), (6, 34, 152), 1.5)
    for z in (75, 0, -75):
        s.box((0, -17, z), (130, 34, 6), 1.5)
    for z in (70, -5):
        s.use(P.shining("#ff9fe0", 1.0)).box((0, -20, z), (112, 8, 3), 1)
    r = np.random.default_rng(8)
    for z in (-72, 3):
        s.use(P.enamel()).box((0, -19, z + 9), (118, 26, 15), 2.5)
        s.use(P.plain("#4c3529", worn=0)).box((0, -19, z + 16.5), (112, 21, 2), 0.3)
        for k in range(9):
            x = -50 + 12.5 * k + r.uniform(-2, 2)
            tall = r.uniform(15, 30)
            s.use(P.leaf()).tube([(x, -20, z + 17), (x + r.uniform(-2, 2), -21, z + 17 + tall)], 1.1, 7)
            for q in range(3):
                side, high, big = (-1, 1, -0.3)[q], tall * (0.62, 0.78, 1.0)[q], r.uniform(5.2, 7.2)
                s.use(P.leaf((k + q) % 2)).ball((x + side * big * 0.8, -22 - q, z + 18 + high), 1, (big, 2.6, big * 0.55), 3)
        if z > 0:
            s.use(P.plain(P.HOT, rough=0.3, worn=0))
            for x, h in ((-37, 24), (13, 20), (38, 27)):
                s.ball((x, -28, z + h), 4.2, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def postcard():
    """A postcard from some other world, taped up."""
    s = on_wall("postcard", 1654, 268, 15)
    s.use(P.plain("#f6efe0", worn=0)).slab(rect(62, 76), -2, 0)
    s.use(P.plain("#8d6ff0", second="#6f58d8", worn=0)).slab(rect(50, 50, 0, 7), -2.8, -1.8)
    s.use(P.plain("#ffd98c", worn=0)).slab(disc(8, 11, 18), -3.6, -2.6)
    s.use(P.plain("#f4ecff", worn=0)).slab([(-22, -14), (4, -14), (-9, 14)], -3.8, -2.6)
    s.use(P.plain("#c9b8ff", worn=0)).slab([(-6, -14), (22, -14), (8, 4)], -4.4, -2.6)
    s.use(P.plain("#f2cf6c", worn=0))
    for x in (-26, 26):
        s.box((x, -3, 36), (18, 1.2, 8), 0.2, (0, 0.7 if x > 0 else -0.7, 0))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for thing in (crest, door, keypad, star_map, helmet, tanks, aid_locker, greens, postcard):
        thing()
