"""What friends keep on the roof: a telescope on the moon with a crate of
charts and a thermos, a bench with a cushion, a mug and the cat, a balloon
tied to it, a skateboard, and a pizza on the parapet."""
import math

import cats
import comickit  # noqa: F401
import kit
import numpy as np
from curves import through
from kinds import THING
from mathutils import Euler, Matrix, Vector
from outlines import rect, star
from pictures import places
from room import WALL

from . import palette as P
from .city import there
from .deck import COPING
from .ground import on_deck

_PLACES = places("roof")
MUG, SLEEPER, BALLOON, MOON = _PLACES["mug"], _PLACES["sleeper"], _PLACES["pictures"]["balloon"], _PLACES["moon"]
SCOPE, CRATE, BENCH, BOARD = (-165.0, 498.0), (-246.0, 490.0), (1616.0, 496.0), (1484.0, 498.0)
SEAT, HALF = 62.0, 98.0  # the bench: how high, half its length


def telescope():
    s = on_deck("telescope", *SCOPE)
    head = Vector((0, 0, 104))
    s.use(P.oak())
    for k, (x, y) in enumerate(((-46, -14), (46, -14), (2, 44))):
        s.tube([head + Vector((x * 0.06, y * 0.06, -4)), (x, y, 1)], [4.6, 3.4], 12)
        s.use(P.dark_steel()).tube([(x * 1.01, y * 1.01, 0), (x * 0.96, y * 0.96, 5)], 4.2, 10)
        s.use(P.brass()).ball(head * 0.5 + Vector((x * 0.5, y * 0.5, 0)), 4.6, (1, 1, 0.5), 3)
        s.use(P.oak())
    s.use(P.dark_steel())
    mid = [head * 0.5 + Vector((x * 0.5, y * 0.5, 0)) for x, y in ((-46, -14), (46, -14), (2, 44))]
    for a, b in zip(mid, mid[1:] + mid[:1]):
        s.tube([a, b], 1.2, 6)
    s.lathe([(8, 98), (11, 101), (11, 110), (7, 116), (6, 122)], 24)
    # The tube, aimed up to the right, at the moon.
    up = math.atan2(SCOPE[1] - 140 - MOON["y"], MOON["x"] - SCOPE[0]) * 0.72
    s.m = s.m @ Matrix.Translation(Vector((0, 0, 134))) @ Matrix.Rotation(-up, 4, "Y") @ Matrix.Rotation(math.pi / 2, 4, "Y")
    s.use(P.plain("#f2ecdf", second="#ded5c6", worn=0.2, rough=0.4)).lathe([(13, -74), (13, 54)], 40)
    s.use(P.brass()).lathe([(17, 54), (17, 92), (15, 92), (15, 60)], 40, close=False)
    s.use(P.plain("#2a2b5c", rough=0.15, worn=0)).lathe([(15, 80), (0.3, 84)], 36, close=False)
    for z in (-42, 26):
        s.use(P.brass()).lathe([(13.4, z - 4), (14.6, z - 3), (14.6, z + 3), (13.4, z + 4)], 40, close=False)
    s.use(P.dark_steel()).lathe([(13.4, -78), (13.4, -72), (9, -84), (9, -94), (6, -94), (6, -104), (5, -104)], 32)
    s.lathe([(3.4, -34), (3.4, 14), (4.6, 16), (4.6, 24)], 20, (-21, 0, 0))  # the finder
    for z in (-24, 6):
        s.tube([(-13, 0, z), (-20, 0, z)], 1.6, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def crate():
    s = on_deck("crate", *CRATE, 2)
    s.use(P.dark_oak()).box((0, 24, 27), (70, 44, 50), 1)
    s.use(P.oak())
    for k in range(3):
        s.box((0, 0, 9 + 18 * k), (74, 3, 15.5), 0.9)
    for x in (-32, 32):
        s.use(P.dark_oak()).box((x, -2.4, 27), (9, 3, 53), 0.8)
        s.use(P.iron())
        for z in (9, 27, 45):
            s.ball((x, -4.2, z), 1.2, n=2)
    s.use(P.oak()).box((0, 24, 55), (76, 52, 4), 1)
    s.use(P.plain("#2c2f6e", worn=0))  # the star chart, over the edge
    s.sheet([[(x, y, z) for x in (-28, -6)] for y, z in ((30, 57.6), (0, 57.6), (-3.6, 56), (-4.4, 48), (-4.2, 30))][::-1], both=True)
    s.use(P.plain("#fff4cf", worn=0, glow=0.2))
    dots = ((-24, 50), (-18, 45), (-12, 48), (-10, 40), (-17, 36))
    for x, z in dots:
        s.ball((x, -5.0, z), 1.1, (1, 0.4, 1), 2)
    s.tube([(x, -4.9, z) for x, z in dots], 0.35, 5)
    s.use(P.plain(P.HOT, worn=0.15, rough=0.4)).lathe([(8.5, 57), (8.5, 85), (7, 89)], 28, (14, 18, 0))  # a thermos
    s.use(P.steel()).lathe([(8.7, 66), (8.7, 69)], 28, (14, 18, 0)).lathe([(7.2, 88), (7.2, 99), (5.5, 101)], 28, (14, 18, 0))
    s.use(P.brass()).lathe([(6.2, 57), (6.8, 67), (5.8, 67), (5.4, 59)], 24, (31, 12, 0), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def bench():
    s = on_deck("bench", *BENCH, 3)
    s.use(P.dark_steel())
    for side in (-1, 1):  # cast ends: legs, arm, back post
        x = side * (HALF - 10)
        front = through([(x, -18, 0), (x, -13, 22), (x, -17, 44), (x, -14, SEAT)], 6)
        back = through([(x, 30, 0), (x, 22, 24), (x, 20, SEAT), (x, 27, 96), (x, 33, 128)], 6)
        arm = through([(x, -15, SEAT), (x, -19, SEAT + 20), (x, -12, SEAT + 31), (x, 8, SEAT + 31), (x, 25, SEAT + 28)], 6)
        for line in (front, back, arm):
            s.tube(line, 3.3, 10)
        s.tube(through([(x, -14, 30), (x, 2, 42), (x, 21, 30)], 6), 2.2, 8)
        s.ball((x, 33, 131), 5, n=3)
        s.use(P.oak()).box((x, -2, SEAT + 35), (11, 40, 5), 1.5)
        s.use(P.dark_steel())
    for k in range(4):
        s.use(P.oak() if k % 2 else P.dark_oak()).box((0, -14 + 11 * k, SEAT), (2 * HALF, 9.4, 5), 1.2)
    for z, y in ((SEAT + 22, 22), (SEAT + 41, 25.5), (SEAT + 60, 29)):
        s.use(P.oak()).box((0, y, z), (2 * HALF, 4.5, 14), 1.4, (-0.18, 0, 0))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _pillow(s, at, w, d, h, turn):
    """A stuffed square, fullest in the middle."""
    keep = s.m
    s.m = keep @ Matrix.LocRotScale(Vector(at), Euler(turn), Vector((1, 1, 1)))
    for side in (-1, 1):
        q = np.linspace(-1, 1, 15)
        full = lambda a, b: d / 2 * ((1 - a ** 4) * (1 - b ** 4)) ** 0.45
        pinch = lambda a, b: 1 - 0.07 * (1 - b * b) * abs(a) ** 3
        s.sheet([[(w / 2 * a * pinch(a, b), side * full(a, b), h / 2 * b * pinch(b, a)) for a in q] for b in q][::-side])
    s.m = keep


def on_the_bench():
    s = on_deck("cushion", *BENCH, 4)
    s.use(P.cloth(P.GOLD, "#d09a34"))
    _pillow(s, (-62, 8, SEAT + 26), 52, 17, 48, (-0.28, 0.12, 0.05))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_deck("cat", *BENCH, 5)
    cats.asleep(s, Vector((SLEEPER["x"] - BENCH[0] + 18, 2, SEAT + 2.5)), P.fur("#e8944a", "#d67f38"), P.fur("#b9602a"), P.fur("#f8e3c2"),
                P.fur("#eaa79a"), P.plain("#d9716c", worn=0), P.plain("#33283a", worn=0))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_deck("mug", *BENCH, 6)
    x, z = MUG["x"] - BENCH[0], SEAT + 2.5
    s.use(P.plain(P.MINT, second="#57bd9c", worn=0.1, rough=0.35)).lathe([(7.5, 0), (8.6, 2), (8.6, 17), (7.4, 17), (7.2, 12)], 30, (x, -8, z), close=False)
    s.use(P.plain("#5b3826", worn=0, rough=0.3)).lathe([(7.4, 13.6), (0.3, 13.6)], 24, (x, -8, z), close=False)
    s.use(P.plain(P.MINT, worn=0.1)).tube([(x + 8 + 6 * math.cos(a), -8, z + 9 + 5.5 * math.sin(a)) for a in np.linspace(-1.4, 1.4, 12)], 1.5, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _balloon_at(t, wide=26.0, widest=0.6):
    """Half its width at t of its height: a round head over a long taper."""
    if t > widest:
        return wide * math.sqrt(max(1 - ((t - widest) / (1 - widest)) ** 2, 0))
    return wide * math.cos((widest - t) / widest * math.pi / 2) ** 0.8


def balloon():
    """A heart's red, tied to the bench's arm; it sways about its knot."""
    u, foot = BALLOON["x"] + BALLOON["w"] / 2, BALLOON["y"] + BALLOON["h"]
    s = on_deck("balloon", u, BENCH[1], 7)
    z0, z1 = BENCH[1] - foot + 1, BENCH[1] - BALLOON["y"] - 72
    s.use(P.cloth("#efe6d6")).tube([(3.2 * math.sin(t * 9) * (1 - t) * t * 3, 0, z0 + (z1 - z0) * t) for t in np.linspace(0, 1, 40)], 0.75, 6)
    s.ball((0, 0, z0), 1.6, n=2)
    red = P.plain(P.HOT, second="#c42c40", rough=0.18, worn=0)
    s.use(red).lathe([(_balloon_at(t) + 0.2, z1 + 66 * t) for t in np.linspace(0, 1, 36)], 48)
    s.lathe([(4.5, z1 - 5), (0.8, z1 + 1)], 16)
    s.use(P.plain("#ffd9dc", worn=0, rough=0.2)).ball((-11, -19.5, z1 + 47), 4, (0.8, 0.35, 1.5), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def balloon_knot():
    """The balloon's string, twice round the bench's arm and in a bow: it
    stays while the balloon sways."""
    s = on_deck("balloon-knot", *BENCH, 7)
    x, top = HALF - 10, SEAT + 37.5
    s.use(P.cloth("#efe6d6"))
    for y in (-17, -14.5):
        s.tube([(x + dx, y, top - 2.5 + dz) for dx, dz in ((-6.2, -3), (-6.2, 3), (6.2, 3), (6.2, -3), (-6.2, -3))], 0.8, 6)
    tied = (x - 6.5, -17, top + 1.2)
    for side in (-1, 1):
        s.tube([tuple(a + b for a, b in zip(tied, d)) for d in through([(0, 0, 0), (side * 5, -1, 4.5), (side * 9, -1, 2.5), (side * 6, -1, -0.5), (0, 0, 0)], 6)], 0.8, 6)
        s.tube([tuple(a + b for a, b in zip(tied, d)) for d in through([(0, 0, 0), (side * 2.5, -4.5, -3), (side * 4, -5.5, -11)], 6)], 0.8, 6)
    s.ball(tied, 1.7, n=2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def skateboard():
    """On its tail, leaning on the bench's end: its wheels and its sticker."""
    s = on_deck("skateboard", *BOARD, 8)
    s.m = s.m @ Matrix.Translation(Vector((0, 4, 0))) @ Matrix.Rotation(0.24, 4, "Y") @ Matrix.Rotation(-0.16, 4, "X")
    half = 12.5
    n = 14
    outline = [(half * math.cos(a), 104 - half + half * math.sin(a)) for a in np.linspace(0, math.pi, n)] + [(half * math.cos(a), half + half * math.sin(a)) for a in np.linspace(math.pi, math.tau, n)]
    s.use(P.plain("#8a67e8", second="#7553d6", worn=0.3)).slab(outline, -1.6, 1.4)
    s.use(P.plain(P.GOLD, worn=0)).slab(star(8, 0, 52), -2.4, -1)
    for z in (24, 80):
        s.use(P.steel()).box((0, -4, z), (10, 6, 8), 1).tube([(-10.5, -7, z), (10.5, -7, z)], 1.5, 8)
        s.use(P.plain("#f5dfa0", worn=0.1))
        for x in (-10.5, 10.5):
            s.tube([(x - 3, -7, z), (x + 3, -7, z)], 4.8, 20)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def pizza():
    """Open on the coping, a slice gone."""
    s = there("pizza", 672, COPING, WALL + 0.03, 9)
    s.use(P.plain("#d9ad70", second="#c5965a", worn=0.1)).box((0, 4, 3.5), (66, 30, 7), 0.7)
    s.slab(rect(66, 46, 0, 29), 19.5, 21)
    s.use(P.plain(P.HOT, worn=0)).tube([(11 * math.cos(a), 19, 32 + 11 * math.sin(a)) for a in np.linspace(0, math.tau, 30)], 1.3, 6)
    s.use(P.plain("#f0c65e", worn=0)).slab([(0, 24.5), (7, 37), (-7, 37)], 18.6, 20)  # a slice, its sign
    s.use(P.plain(P.HOT, worn=0))
    for x, z in ((-2, 34), (2.5, 32), (0, 28.5)):
        s.ball((x, 18.4, z), 1.3, (1, 0.5, 1), 2)
    s.use(P.plain("#efc45c", second="#e0aa42", mottle=0.15, worn=0)).ball((0, 4, 7), 1, (27, 12.5, 3), 4)
    s.use(P.plain("#c9853f", worn=0)).tube([(27 * math.cos(a), 4 + 12.5 * math.sin(a), 8) for a in np.linspace(0.5, math.tau - 0.1, 44)], 2.2, 8)
    s.use(P.plain("#c4363d", worn=0))
    for x, y in ((-15, 1), (-3, -4), (10, -2), (-7, 9), (7, 8)):
        s.ball((x, y, 9.4), 3.2, (1, 1, 0.35), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for thing in (telescope, crate, bench, on_the_bench, balloon_knot, skateboard, pizza):
        thing()
