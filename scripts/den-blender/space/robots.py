"""Two robots, each a picture of its own, for the Lobby moves them: the buddy
who hovers by the crest and waves (its eyes, its lamp and its jet are the
Lobby's), and the little cleaner that goes to and fro."""
import math

import comickit  # noqa: F401
import kit
from kinds import THING
from kit import Shape
from pictures import places
from room import FOCAL, floor, on_wall

from . import palette as P
from .shapes import arc, pillow

_PLACES = places("space")
AT, ARM, BOT = _PLACES["robot"], _PLACES["pictures"]["robot-arm"], _PLACES["pictures"]["bot"]
OUT = 70.0


def _here(name, seed=1):
    return on_wall(name, AT["x"], AT["y"], seed, out=OUT)


def hoverer():
    s = _here("robot")
    s.use(P.enamel())
    pillow(s, (0, 0, 0), (45, 30, 40), 0.55, 56)
    s.use(P.steel())
    for side in (-1, 1):
        s.tube([(side * 42, 0, 6), (side * 50, 0, 6)], 11, 24).tube([(side * 50, 0, 6), (side * 53, 0, 6)], 7.5, 24)
    s.use(P.plain(P.GOLD, worn=0.15))
    for side in (-1, 1):
        s.tube([(side * 52, 0, 6), (side * 54.4, 0, 6)], 5, 20)
    s.use(P.steel())
    pillow(s, (0, -21, 9), (37, 10.5, 23.5), 0.50, 48)
    s.use(P.black_glass())
    pillow(s, (0, -24, 9), (34, 9.5, 20.5), 0.50, 48)
    s.use(P.shining("#ffcf5e", 1.3)).tube(arc(0, 3.5, 9, math.pi + 0.45, math.tau - 0.45, -34.2, squash=0.8), 1.7, 10)
    s.use(P.plain("#ff9db0", glow=0.35, worn=0))
    for side in (-1, 1):
        s.ball((side * 23.5, -32.4, 0.5), 3.8, (1, 0.25, 0.75), 3)
    s.use(P.steel()).tube([(0, -29, -24.5), (0, -31.5, -24.5)], 6.6, 24)
    s.use(P.plain(P.GOLD, rough=0.3)).ball((0, -31.5, -24.5), 4.8, (1, 0.5, 1), 3)
    s.use(P.steel()).lathe([(8, 39), (7, 43), (2.2, 45), (2.0, 60)], 24)
    s.use(P.plain("#8f2c3c", rough=0.3, worn=0)).ball((0, 0, 64), 6.4, n=3)
    s.use(P.dark_steel()).lathe([(13, -46), (16, -45), (21, -37), (19, -33)], 32)
    s.use(P.steel()).lathe([(21.5, -38.5), (22.3, -37.5), (21.5, -36)], 32, close=False)
    # The left arm hangs, its hand a little to us.
    s.use(P.steel()).ball((-46, -4, -15), 7, n=3).tube([(-47, -4, -16), (-54, -8, -26), (-52, -12, -37)], [4.2, 3.8, 3.8], 14)
    _hand(s, (-51, -13, -43))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _hand(s, at, up=-1):
    """A soft mitt with two fingers."""
    x, y, z = at
    s.use(P.enamel()).ball(at, 7.4, (1, 0.8, 0.95), 3)
    s.use(P.plain(P.GOLD, worn=0.1)).lathe([(5.4, -1.2), (6, 0), (5.4, 1.2)], 20, (x, y, z - up * 6.4))


def arm():
    """Raised to wave, about its shoulder at the picture's foot."""
    s = _here("robot-arm", 2)
    s.use(P.steel()).ball((46, -4, -15), 7, n=3)
    s.tube([(47, -4, -14), (57, -8, -4), (61, -11, 14), (60, -12, 24)], [4.2, 4.0, 3.8, 3.8], 14)
    _hand(s, (60, -12, 32), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def cleaner():
    """A round sweeper with a flag, on the deck."""
    u, row = BOT["x"] + BOT["w"] / 2, 497.0
    x, away = floor(u, row)
    s = Shape("cleaner", 3).move((x, away, 0), (0, 0, 0), away / FOCAL)
    s.use(P.dark_steel()).lathe([(33, 2), (37, 4), (37, 9), (35, 11)], 56)
    s.use(P.enamel()).lathe([(36, 10), (36.5, 17), (33, 21), (20, 23.5), (0.2, 24)], 56)
    s.use(P.plain(P.GOLD, worn=0.1)).lathe([(36.9, 11.5), (37.3, 12.5), (37.3, 14.5), (36.9, 15.5)], 56, close=False)
    s.use(P.black_glass())
    pillow(s, (0, -31, 15.5), (15, 7, 4.6), 0.5, 36)
    s.use(P.shining("#ffcf5e", 1.3))
    for side in (-1, 1):
        s.ball((side * 5.5, -37.4, 16), 2.0, (1, 0.4, 1.15), 3)
    s.use(P.steel()).tube([(18, 6, 22), (18, 6, 50)], 0.9, 8).ball((18, 6, 50.6), 1.7, n=2)
    s.use(P.cloth(P.HOT, "#b92a3c")).slab([(18.6, 38), (32, 43), (18.6, 48.5)], 5.4, 6.6)
    s.use(P.plain("#c9cfe6", worn=0))
    for k in range(26):  # its brush, out to the front
        a = math.pi * (1.12 + 0.70 * k / 25)
        s.tube([(34 * math.cos(a), 34 * math.sin(a), 4), (41 * math.cos(a), 41 * math.sin(a), 0.6)], 0.7, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
