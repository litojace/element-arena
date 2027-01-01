"""What is at your feet: the jetty's end, the bank's stones and cattails in the
corners, water lilies on the pond. Built at a size of 1 and stood by the
picture's px. The game lays each by itself, at the screen's edges, so each has
a window of its own here."""
import math
from dataclasses import dataclass
from typing import Callable

import plazakit  # noqa: F401
import kit
import nature
import waterside
from kinds import PAVING, THING

from plants.lily import lily
from plaza import palette as P

from .view import EYE, FAR, HY, TALL, WIDE, across, on_water


def jetty():
    """Planks laid across two beams on posts, seen from where you stand on it."""
    s = kit.Shape("jetty", 8)
    up = 0.030                       # its top over the water
    far = (EYE - up) * FAR / (990 - 320)
    left, right = across(1684, far), across(2160, far)
    wide, plank = right - left, 0.017
    y = far
    n = 0
    while y > 0.20:
        tone = (P.WOOD, "#c69660", "#ad7a4a", "#bd8a57")[s.rnd.randrange(4)]
        s.use(kit.hue(tone, second=P.WOOD_DARK, wood=True, mottle=0.10, grain=60, bump=0.4, worn=0.4, vary=0))
        s.box(((left + right) / 2 + s.rnd.uniform(-1, 1) * 0.003, y, up - 0.004), (wide + s.rnd.uniform(0, 0.008), plank - 0.0014, 0.008), 0.0010, (0, 0, s.rnd.uniform(-0.006, 0.006)))
        s.use(kit.hue("#5b4a40", rough=0.5, worn=0, vary=0))
        for x in (left + 0.018, right - 0.018):
            s.ball((x, y, up + 0.0006), 0.0022, (1, 1, 0.5), 2)
        y, n = y - plank, n + 1
    beam = kit.timber(P.WOOD_DARK, "#4f3524", vary=0)
    for x in (left + 0.016, right - 0.016):
        s.use(beam).box((x, far / 2 + 0.1, up - 0.016), (0.014, far - 0.2, 0.016), 0.002)
        s.use(kit.timber(P.WOOD, P.WOOD_DARK, vary=0)).tube([(x, far + 0.022, -0.02), (x, far + 0.022, up + 0.018)], [0.0125, 0.0115], 16)
        s.use(kit.hue("#d9c08c", second="#a98d58", grain=300, worn=0, vary=0))
        for i in range(3):
            s.lathe([(0.0118, -0.0022), (0.0142, 0), (0.0118, 0.0022)], 18, (x, far + 0.022, up + 0.003 + i * 0.0040), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def heap(name, boulders):
    """Boulders in a bottom corner: each its column, its foot's row, how wide."""
    rock = [kit.hue(c, second="#a8a598", mottle=0.10, grain=60, bump=0.3, worn=0.3, moss=P.MOSS, mossy=0.5, vary=0.05) for c in P.BANK]
    for i, (col, row, wide) in enumerate(boulders):
        at, px = on_water(col, row)
        kit.stand(nature.stone(f"{name}{i}", i + 3, rock[i % 4], 1.0, 0.62, 4, 0.18), at, wide * px, i * 0.9, index=THING)


def stones():
    heap("right", ((2560, 945, 180), (2452, 1020, 220), (2600, 1040, 200), (2312, 1066, 160)))


def stones_left():
    heap("left", ((6, 940, 180), (112, 1012, 215), (-40, 1050, 190), (262, 1068, 150)))


def cattails():
    at, px = on_water(2542, FOOT)
    kit.stand(waterside.reeds("cattails", 0.62, 1.0, 8, 60), at, 415 * px, index=THING)


SEEN = math.radians(14)  # the least angle a pad is seen from
OPENED = 0.75            # how much flatter a flower's petals lie on our side


def leaf(seed, col, row, wide, petals=None):
    """A water lily's pad, in flower if given how much of its `petals` shows in
    the shade. Seen from so low, a pad far out is a line: it lifts its far side
    to us, and its flower opens our way."""
    at, px = on_water(col, row)
    size, lift = wide * px, max(0.0, SEEN - math.atan((row - HY) / FAR))
    pad = kit.stand(lily(seed, petals is not None, petals or 0.0, OPENED), (at[0], at[1], size / 2 * math.sin(lift)), size, index=THING)
    pad.rotation_euler.x = lift


@dataclass(frozen=True)
class Piece:
    """A near thing: what builds it at an hour (hours.py), its window in the
    picture (x0, x1, top, foot) and whether what it does to the water round it belongs to its picture."""
    build: Callable
    window: tuple
    on_pond: bool = True


def standing(size, across_at, foot):
    """The window of a picture of this size, its foot's middle there."""
    w, h = size
    return (round(across_at - w / 2), round(across_at + w / 2), foot - h, foot)


# The game's sizes (apps/client/src/plaza/fight/pieces.ts) and places
# (backdrop.ts) on a screen as wide as the picture.
STONES, FOOT = (420, 300), TALL + 12
PIECES = {
    "jetty": Piece(lambda _: jetty(), standing((640, 240), WIDE * 0.775, TALL + 26)),
    "stones": Piece(lambda _: stones(), standing(STONES, WIDE - STONES[0] * 0.32, TALL + 40)),
    "stones-left": Piece(lambda _: stones_left(), standing(STONES, STONES[0] * 0.32, TALL + 40)),
    "lily": Piece(lambda hour: leaf(2, 300, 750, 205, hour.petals), standing((240, 130), 300, 800)),
    "pad": Piece(lambda _: leaf(3, 640, 995, 196), standing((220, 100), 640, 1045)),
    # They sway: nothing of theirs on the water.
    "reeds": Piece(lambda _: cattails(), standing((300, 460), 2542, FOOT), on_pond=False),
}
