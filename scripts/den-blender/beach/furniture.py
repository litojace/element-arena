"""On the sand: a torch, a sandcastle, a bucket and spade and a starfish on
the left; two surfboards, a cooler with a coconut drink and a beach ball on
the right; the straw mat; and what moves, each a picture alone: the torch's
flame and a crab."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from curves import through
from kinds import FIRE, LITTLE, THING
from kit import TAU, Shape, hue
from mathutils import Matrix, Vector
from outlines import star
from pictures import places
from room import FOCAL, MIDDLE, floor
from rugs import Mat
from shallows.props import shell

from . import palette as P
from .bamboo import lashing, pole
from .on_the_wall import starfish
from .thatch import blade

_PLACES = places("beach")
TORCH, CASTLE, BUCKET, STAR = (-344.0, 486.0), (6.0, 484.0), (122.0, 490.0), (-104.0, 494.0)
BOARDS, COOLER, BALL = ((1494.0, 476.0), (1600.0, 480.0)), (1742.0, 490.0), (1880.0, 496.0)
CRAB = (-250.0, 502.0)


def _unit(place):
    """One drawing unit there, in the world's."""
    return floor(*place)[1] / FOCAL


def torch():
    unit = _unit(TORCH)
    s = Shape("torch", 1).move(scale=unit)
    top = TORCH[1] - _PLACES["flame"]["y"]
    pole(s, (0, 0, -4), (0, 0, top - 40), 8.5, 70, [P.bamboo(1), P.bamboo(3)], P.joint())
    s.use(P.dark()).lathe([(8, top - 52), (19, top - 8), (20, top - 4), (17, top - 4), (15, top - 9)], 28)
    for k in range(120):
        a = k * TAU / 120 + s.rnd.uniform(-0.03, 0.03)
        out = Vector((math.cos(a), math.sin(a), 0))
        blade(s, out * 20.5 + Vector((0, 0, top - 6 + s.rnd.uniform(-2, 2))), out * (11 + s.rnd.uniform(0, 5)) + Vector((0, 0, top - 62 - s.rnd.uniform(0, 8))), 3.6, out)
    s.use(P.rope())
    lashing(s, (0, 0, top - 46), (0, 0, 1), 13.5, 4, 0.16)
    s.use(P.dark()).lathe([(20, top - 9), (23, top - 7), (23, top - 1), (20, top + 1), (17, top - 1)], 32)
    s.use(P.sand()).lathe([(30, -2), (19, 3.5), (8, 7)], 24, wobble=0.15)
    kit.stand(s.mesh(), (*floor(*TORCH), 0), index=THING)


def flame():
    """Three tongues, the hottest within: a picture alone, for it flickers."""
    place, unit = TORCH, _unit(TORCH)
    top = TORCH[1] - _PLACES["flame"]["y"]
    for k, (colour, glow, wide, tall, lean, near) in enumerate((("#e4452f", 0.9, 16, 62, 5, 0), ("#f58a2e", 1.2, 11.5, 45, -3, -18), ("#ffd45e", 1.7, 6.5, 28, 2, -31))):
        # The inner ones stand nearer: back towards the room's axis by what that
        # would push them off it, so that all three show over the bowl's middle.
        aside = near * (place[0] - MIDDLE) / FOCAL
        s = Shape(f"flame{k}", k).move((aside * unit, 0, 0), scale=unit)
        line = [(lean * math.sin(t * 4.4) * t + lean * t * 0.7, near, top - 5 + tall * t) for t in np.linspace(0, 1, 22)]
        thick = [max(0.15, wide * (math.sin(math.pi * min(1, 0.22 + 0.78 * t ** 0.8)) ** 0.9) * (1 - 0.30 * t)) for t in np.linspace(0, 1, 22)]
        s.use(hue(colour, glow=glow, worn=0, vary=0, mottle=0.02, bump=0)).tube(line, thick, 24)
        if k == 0:  # two small tongues beside the great one
            for side, long in ((1, 40), (-1, 32)):
                s.tube([(side * 9, near, top - 3), (side * 14.5, near, top + long * 0.38), (side * 13, near, top + long * 0.68), (side * 17, near, top + long)], [6, 5.5, 3.2, 0.2], 16)
        kit.stand(s.mesh(), (*floor(*place), 0), index=FIRE)


def _crenels(s, r, z, tall, many=6):
    for k in range(many):
        a = (k + 0.5) * TAU / many
        s.box((r * 0.86 * math.cos(a), r * 0.86 * math.sin(a), z + tall / 2), (r * 0.42, r * 0.34, tall), 1.2, (0, 0, a))


def _tower(s, x, y, r, tall, many=6):
    s.use(P.packed_sand()).lathe([(r * 1.12, 0), (r, 4), (r * 0.94, tall * 0.7), (r * 0.98, tall - 4), (r * 1.12, tall - 3), (r * 1.12, tall)], 26, (x, y, 0), wobble=0.02)
    keep = s.m.copy()
    s.m = keep @ Matrix.Translation((x, y, 0))
    _crenels(s, r * 1.1, tall - 0.5, 6.5, many)
    s.m = keep


def castle():
    """Two round towers and a taller keep behind their wall, pressed out of a
    bucket and patted smooth; shells set in it, a paper flag."""
    unit = _unit(CASTLE)
    s = Shape("sandcastle", 2).move(scale=unit)
    s.use(P.packed_sand()).ball((0, 0, 0), 1, (92, 40, 9), 4, 0.10)
    s.move((0, 0, 6 * unit), scale=unit)
    _tower(s, -46, -6, 17, 44)
    _tower(s, 44, -4, 19, 54)
    _tower(s, 4, 12, 21, 72, 7)
    s.use(P.packed_sand()).box((0, -4, 15), (88, 14, 30), 2)
    for k in range(6):
        s.box((-34 + 13.4 * k, -4, 32.5), (7.4, 13, 6.5), 1.2)
    s.use(P.plain("#7a5a38", worn=0))
    door = [(-8, 0), (8, 0), (8, 11)] + [(8 * math.cos(a), 11 + 8 * math.sin(a)) for a in np.linspace(0, math.pi, 13)][1:-1] + [(-8, 11)]
    s.slab([(x - 2, z) for x, z in door], -11.6, -8)
    for x, y, z in ((44, -23.0, 34), (4, -9.4, 52), (-46, -22.4, 27)):
        s.slab([(x - 3, z - 5), (x + 3, z - 5), (x + 3, z + 3), (x, z + 6.5), (x - 3, z + 3)], y, y + 3)
    for x, z, r, c in ((-24, 13, 9, ("#e98aa6", "#f4b3c4", "#fde8ee")), (22, 13, 9, ("#eab84e", "#f4d07e", "#fff0cc")), (62, -1, 11, ("#e6cda4", "#f3e2c2", "#fffaf0"))):
        shell(s, (x, -13.5 if x < 40 else -24, z), r, 1, math.pi / 2 - 0.25, c, 7)
    s.use(P.driftwood()).tube([(4, 12, 70), (4, 12, 104)], 1.2, 8)
    rows = [[(4 + 26 * t, 12 + 2.5 * math.sin(t * 6), 95 + 8.5 * (1 - t) * v) for v in np.linspace(-1, 1, 5)] for t in np.linspace(0, 0.98, 9)]
    s.use(P.cloth(P.HOT)).sheet(rows, both=True)
    kit.stand(s.mesh(), (*floor(*CASTLE), 0), index=THING)


def bucket_and_spade():
    unit = _unit(BUCKET)
    s = Shape("bucket", 3).move(scale=unit)
    s.use(P.plain(P.HOT, second="#bf2f3c", worn=0.3, rough=0.45)).lathe([(16, 0), (17, 1), (21.5, 38), (23.5, 38.5), (23.5, 42), (21.5, 42.5)], 36)
    s.use(P.sand()).ball((0, 0, 39), 1, (21, 21, 6), 3, 0.06)
    s.use(P.plain("#fbf3e2", worn=0.2)).lathe([(19.0, 16), (20.05, 25)], 36, close=False)
    s.use(P.plain("#e9e2d2", worn=0, rough=0.4)).tube([(23.5 * math.cos(a), -9 - 7 * math.sin(a), 38 + 9 * math.sin(a)) for a in np.linspace(math.pi, 0, 19)], 1.3, 8)
    for x in (-1, 1):
        s.ball((x * 23.5, -4, 38), 2.8, n=2)
    s.use(P.plain(P.GOLD, worn=0)).slab([(x, 20.5 + z) for x, z in star(8)], -21.8, -18)
    kit.stand(s.mesh(), (*floor(*BUCKET), 0), index=THING, turn=0.25)
    s = Shape("spade", 4)  # stuck in the castle's own mound, on its left
    s.move((-84 * unit, -6 * unit, -3 * unit), (0.06, -0.20, 0.15), unit)
    blade_rows = [[(11 * v * (1 - 0.35 * t ** 3), 2.2 * v * v - 1.5, 30 - 30 * t) for v in np.linspace(-1, 1, 7)] for t in np.linspace(0, 1, 9)]
    s.use(P.plain("#58aede", second="#4a9cce", worn=0.3, rough=0.45)).sheet(blade_rows, both=True)
    s.use(P.plain(P.GOLD, worn=0.2)).tube([(0, -0.5, 26), (0, 0, 72)], 2.6, 10)
    s.tube([(-9, 0, 74), (9, 0, 74)], 3.0, 10)
    kit.stand(s.mesh(), (*floor(*CASTLE), 0), index=THING)


def sand_star():
    unit = _unit(STAR)
    s = Shape("sand-star", 5).move(turn=(-math.pi / 2, 0, 0.3), scale=unit)  # flat on the sand
    starfish(s, 24, "#f0884e", "#dd6d3f")
    kit.stand(s.mesh(), (*floor(*STAR), 0), index=THING)


def crab():
    """A small red crab that potters along the wall."""
    unit = _unit(CRAB) * 0.92
    s = Shape("crab", 6)
    red, deep = P.plain("#ea5b43", second="#d84836", worn=0.15, rough=0.4), P.plain("#c93f30", worn=0)
    s.use(red).ball((0, 0, 12), 1, (15, 10, 8.6), 4)
    s.use(P.plain("#f9c9a5", worn=0)).ball((0, -1.6, 9.6), 1, (11.5, 9.2, 5.6), 3)
    s.use(deep)
    for side in (-1, 1):
        for k in range(3):
            y = 3 - 4 * k
            s.tube([(side * 10, y, 9), (side * (17 + k), y - 1, 11.5 - k), (side * (20 + k * 0.6), y - 2, 0.6)], [2.0, 1.8, 0.8], 8)
        s.use(red).tube([(side * 11, -5, 11), (side * 18, -8, 12), (side * 20, -9, 18)], [2.4, 2.4, 2.8], 10)
        s.ball((side * 20, -9.3, 20.6), 1, (4.3, 3.6, 4.0), 3)  # the palm, which both pincers grow from
        for bend, thick in ((((20, 20), (24.6, 22.6), (25.4, 27), (21.6, 31)), 3.3), (((20, 20), (16.8, 23.2), (16.9, 26.4), (19, 29.4)), 2.4)):
            line = through([(side * x, -9.5, z) for x, z in bend], 5)
            s.tube(line, [thick * (1 - (i / (len(line) - 1)) ** 2.6) + 0.5 for i in range(len(line))], 12)
        s.use(deep).tube([(side * 5, -5, 18), (side * 5.6, -6, 24)], 1.2, 8)
        s.use(P.plain("#ffffff", worn=0, rough=0.2)).ball((side * 5.6, -6.4, 26), 3.7, n=3)
        s.use(P.plain("#2c1e1c", worn=0, rough=0.2)).ball((side * 5.2, -9.0, 26), 2.0, (1, 0.7, 1.1), 3)
        s.use(P.plain("#ffffff", worn=0, glow=0.4)).ball((side * 5.2 - 0.7, -10.2, 27), 0.6, n=2)
        s.use(P.plain("#f59a86", worn=0)).ball((side * 9, -8.2, 12.4), 1, (2.3, 1.2, 1.5), 2)
        s.use(deep)
    s.tube([(4.2 * t, -10.6 + 0.8 * t * t, 11.4 + 1.5 * t * t) for t in np.linspace(-1, 1, 9)], 0.75, 6)
    kit.stand(s.mesh(), (*floor(*CRAB), 0), unit, index=THING)


# ---- the right
def _board(k, place, long, wide, lean, tilt, colour, deep, paint):
    """A surfboard on its tail, leaning on the wall: `lean` back, `tilt` to
    the left, in drawing units."""
    unit = _unit(place)
    s = Shape(f"board{k}", k)
    s.move((0, 0, 4 * unit), (-lean, -tilt, 0), unit)
    half = lambda t: wide / 2 * (1 - (1 - min(t / 0.42, 1)) ** 2.2 * 0.52) * (1 - max(0, (t - 0.42) / 0.58) ** 2.5) ** 0.75
    ts, vs = np.linspace(0, 0.9995, 60), np.linspace(-1, 1, 17)
    rocker = lambda t: -26 * max(0, t - 0.55) ** 2
    front = [[(half(t) * v, rocker(t) - 4.6 * (1 - v ** 4) - 0.2, long * t) for v in vs] for t in ts]
    back = [[(half(t) * v, rocker(t) + 4.6 * (1 - v ** 4) + 0.2, long * t) for v in vs[::-1]] for t in ts]
    s.use(P.plain(colour, second=deep, worn=0.12, rough=0.22))
    s.sheet(front).sheet(back)

    def band(t0, t1, wide, material, over=0.35):
        """Paint on its deck from `t0` to `t1` of its length, `wide` of its
        width."""
        rows = [[(half(t) * v, rocker(t) - 4.6 * (1 - v ** 4) - 0.2 - over, long * t) for v in np.linspace(-wide, wide, 9)] for t in np.linspace(t0, t1, max(4, round(60 * (t1 - t0))))]
        s.use(material).sheet(rows, both=True)
    deck = lambda x, z, over: (x, rocker(z / long) - 4.6 * (1 - (x / max(half(z / long), 1)) ** 4) - 0.2 - over, z)
    paint(s, band, deck, long)
    kit.stand(s.mesh(), (*floor(*place), 0), index=THING)
    m = Shape(f"board-sand{k}", k).use(P.sand()).ball((0, 0, 0), 1, (54, 20, 9), 4, 0.12)
    kit.stand(m.mesh(), (*floor(*place), -0.004), unit, index=THING)


def _striped(s, band, deck, long):
    red, sky = P.plain(P.HOT, worn=0.1, rough=0.25), P.plain("#5fb4d8", worn=0.1, rough=0.25)
    band(0, 0.98, 0.17, red)
    band(0.20, 0.248, 0.93, sky, 0.6)
    band(0.262, 0.275, 0.93, sky, 0.6)


def _flowered(s, band, deck, long):
    white = P.plain("#fff8ea", worn=0.05, rough=0.25)
    band(0.17, 0.215, 0.94, white, 0.5)
    band(0.24, 0.257, 0.94, white, 0.5)
    mid = long * 0.62
    s.use(white)
    for k in range(5):
        a = k * TAU / 5 + math.pi / 2
        petal = []
        for t in np.linspace(0, 1, 8):
            h = 7.5 * math.sin(math.pi * min(1, 0.08 + 0.86 * t)) ** 0.7
            petal.append([deck(4 * math.cos(a) + 17 * t * math.cos(a) - h * v * math.sin(a), mid + 4 * math.sin(a) + 17 * t * math.sin(a) + h * v * math.cos(a), 0.6) for v in (-1, -0.4, 0.4, 1)])
        s.sheet(petal, both=True)
    s.use(P.plain(P.HOT, worn=0)).ball(deck(0, mid, 1.0), 5.2, (1, 0.3, 1), 3)


def surfboards():
    _board(1, BOARDS[0], 352, 92, 0.135, 0.020, "#fbf3e2", "#efe4cc", _striped)
    _board(2, BOARDS[1], 318, 88, 0.150, 0.115, "#f4c14a", "#e9b139", _flowered)


def cooler():
    unit = _unit(COOLER)
    s = Shape("cooler", 7).move((0, 0, 0), (0, 0, -0.10), unit)
    sky, white = P.plain("#79c3e2", second="#69b5d6", worn=0.25, rough=0.45), P.plain("#fdf8ec", worn=0.2, rough=0.45)
    s.use(sky).box((0, 0, 34), (118, 62, 60), 5)
    s.use(white).box((0, 0, 70), (124, 67, 14), 4).box((0, 0, 7), (120, 64, 9), 2)
    s.use(P.plain("#e9e2d2", worn=0)).box((0, -34, 60), (22, 5, 12), 1.5)
    s.tube([(-61, -20, 52), (-67, -20, 40), (-67, 20, 40), (-61, 20, 52)], 2.6, 10)
    s.use(P.plain("#fdf8ec", worn=0)).slab([(11 * math.cos(a) - 34, 30 + 11 * math.sin(a)) for a in np.linspace(0, TAU, 25)[:-1]], -32, -30.5)
    s.use(P.plain(P.HOT, worn=0))  # a crab on its badge
    s.ball((-34, -32.5, 29), 1, (5.4, 1.2, 3.8), 3)
    for x in (-1, 1):
        s.tube([(-34 + 4 * x, -32.4, 31), (-34 + 7.5 * x, -32.4, 35)], [1.0, 1.7], 8)
    s.use(P.plain(P.GOLD, worn=0)).slab([(x + 32, z + 28) for x, z in star(9)], -32, -30.5)
    kit.stand(s.mesh(), (*floor(*COOLER), 0), index=THING)
    _coconut(unit)


def _coconut(unit):
    s = Shape("coconut", 8).move((6 * unit, -4 * unit, 77 * unit), (0, 0, 0), unit)
    s.use(hue("#7a4d2a", second="#5f3a1f", grain=30, bump=0.5, worn=0.2, vary=0)).lathe([(8, 0), (15, 4), (19, 13), (18.5, 21), (15.5, 27)], 30, wobble=0.02)
    s.use(P.plain("#fffaf0", worn=0)).lathe([(15.6, 26.6), (15.2, 28.2), (12.8, 28), (12.4, 25)], 30)
    s.use(P.plain("#e9f6f0", worn=0, rough=0.2)).lathe([(12.6, 24.4), (12.6, 25.4)], 30)
    s.use(P.plain(P.HOT, worn=0)).tube([(3, 0, 20), (10, -2, 47), (17, -3, 50)], 1.35, 8)
    s.use(P.driftwood()).tube([(-6, 2, 20), (-12, 2, 49)], 0.8, 6)
    cx, cz = -12.2, 50
    for k in range(10):
        a0, a1 = k * TAU / 10, (k + 1) * TAU / 10
        s.use(P.plain(("#f6c452", "#fdf5e2")[k % 2], worn=0))
        s.sheet([[(cx, 2, cz), (cx, 2, cz)], [(cx + 17 * math.cos(a0) - 1, 2 + 17 * math.sin(a0), cz - 7 + 3.4 * math.cos(a0)), (cx + 17 * math.cos(a1) - 1, 2 + 17 * math.sin(a1), cz - 7 + 3.4 * math.cos(a1))]], smooth=False, both=True)
    s.use(P.leaf(1)).sheet([[(8 + 14 * t, -10 - 3 * t, 27 + 8 * math.sin(2.4 * t) + 4.5 * v * math.sin(math.pi * min(1, t * 0.92 + 0.08))) for v in (-1, 0, 1)] for t in np.linspace(0, 1, 9)], both=True)
    kit.stand(s.mesh(), (*floor(*COOLER), 0), index=THING)


def ball():
    unit = _unit(BALL)
    r = 31.0
    s = Shape("beach-ball", 9).move((0, 0, r * unit), (0.75, 0.35, 0.2), unit)
    colours = ("#fdf6e6", P.HOT, "#fdf6e6", "#f4c14a", "#fdf6e6", "#5fb4d8")
    for k, colour in enumerate(colours):
        a0 = k * TAU / 6
        s.use(P.plain(colour, worn=0, rough=0.25))
        s.sheet([[(r * math.sin(b) * math.cos(a), r * math.sin(b) * math.sin(a), r * math.cos(b)) for a in np.linspace(a0, a0 + TAU / 6, 9)] for b in np.linspace(0.06, math.pi - 0.06, 25)][::-1])
    s.use(P.plain("#fdf6e6", worn=0)).ball((0, 0, r * 0.985), 1, (5, 5, 1.5), 3).ball((0, 0, -r * 0.985), 1, (5, 5, 1.5), 3)
    # So far to the side the eye sees a ball drawn out: this one is narrower by as much.
    x, y = floor(*BALL)
    kit.stand(s.mesh(), (x, y, 0), (y / math.hypot(x, y), 1, 1), index=THING)


def mat():
    """Straw plaited across, a blue band sewn on all round it, a fringe at its
    two ends."""
    m = Mat(_PLACES["mat"])
    s = Shape("mat", 10)
    m.layer(s.use(P.rush(1)), 0.0, 0.001, 0.014, round_=0.04)
    n = 64
    deep = (m.deep - 0.03) / n
    for i in range(n):
        s.use(P.rush(i % 3 if i % 2 else 0)).box((0, m.front + 0.015 + (i + 0.5) * deep, 0.015), (2 * m.half - 0.02, deep - 0.004, 0.012), 0.004)
    for x in np.arange(-m.half + 0.36, m.half - 0.3, 0.345):  # the threads that hold it
        s.use(P.rush(1)).tube([(x, y, 0.0215) for y in (m.front + 0.03, m.back - 0.03)], 0.0045, 6)
    m.layer(s.use(P.cloth(P.BLUE, "#287d9d")), 0.10, 0, 0.0262, hole=0.25)
    s.use(P.cloth("#f7eeda"))
    long, inset = 0.075, 0.175
    x1, y0, y1 = m.half - inset, m.front + inset, m.back - inset
    for q in np.arange(-x1, x1 - long / 2, long * 1.7):
        for y in (y0, y1):
            s.box((q + long / 2, y, 0.0275), (long, 0.016, 0.004), 0.001)
    for q in np.arange(y0, y1 - long / 2, long * 1.7):
        for x in (-x1, x1):
            s.box((x, q + long / 2, 0.0275), (0.016, long, 0.004), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def build():
    for thing in (torch, castle, bucket_and_spade, sand_star, surfboards, cooler, ball, mat):
        thing()
