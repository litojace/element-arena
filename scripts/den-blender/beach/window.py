"""The window on the sea: bamboo posts, a rolled blind tied up, a straw hood
with its fringe, a low sill with things found on the beach."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import TAU
from mathutils import Vector
from pictures import places
from room import on_wall

from . import palette as P
from .bamboo import lashing, pole
from .shell import OPENING, POST
from .thatch import blade, fringe

_PLACES = places("beach")
HOOD = _PLACES["hood"]
X0, X1, TOP, SILL = OPENING["x0"], OPENING["x1"], OPENING["y0"], OPENING["y1"]
EAVES, OUT = 166.0, 46.0          # the hood's lower edge: its row, how far out
SHELF = 40.0                      # how deep the sill is


def frame():
    s = on_wall("window", 0, 0, 4)
    tones = [P.bamboo(i) for i in (1, 3)]
    for u in (X0 - POST, X1 + POST):
        pole(s, (u, -4, -(SILL + 6)), (u, -4, -(TOP - 34)), POST, 84, tones, P.joint())
    pole(s, (X0 - 34, -10, -(TOP - 10)), (X1 + 34, -10, -(TOP - 10)), 9, 120, tones, P.joint())
    s.use(P.rope())
    for u in (X0 - POST, X1 + POST):
        lashing(s, (u, -7, -(TOP - 10)), (1, 0, 0), 10.5, 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def blind():
    """Rolled up under the lintel, two red ties round it."""
    s = on_wall("blind", 0, 0, 5)
    row, r = TOP + 12, 11.0
    for k in range(28):
        a = k * TAU / 28
        s.use(P.rush(k % 3)).tube([(X0 + 5, -4 + r * math.cos(a), -row + r * math.sin(a)), (X1 - 5, -4 + r * math.cos(a), -row + r * math.sin(a))], 1.35, 6)
    s.use(P.dark()).tube([(X0 + 5.5, -4, -row), (X1 - 5.5, -4, -row)], r, 16)
    for u, long in ((X0 + 58, 24), (X1 - 58, 30)):
        s.use(P.cloth(P.HOT))
        s.tube([(u, -4 + (r + 2) * math.cos(a), -row + (r + 2) * math.sin(a)) for a in np.linspace(0, TAU, 25)], 2.2, 8)
        s.tube([(u, -4 - r - 2, -row), (u - 1.5, -8 - r, -row - r - 4), (u + 0.5, -5 - r, -row - r - long)], 1.2, 8)
        s.ball((u + 0.5, -5 - r, -row - r - long - 3), 4.0, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def hood():
    """Straw laid down a slope that comes out over the window."""
    s = on_wall("hood", 0, 0, 6)
    x0, x1 = HOOD["x0"], HOOD["x1"]
    head = 116.0
    s.use(P.dark()).sheet([[(x0 + 24, -2, -head), (x1 - 24, -2, -head)], [(x0 + 4, -OUT + 2, -EAVES), (x1 - 4, -OUT + 2, -EAVES)]], both=True)
    for t0, t1 in ((0.62, 1.12), (0.30, 0.82), (0.0, 0.5)):
        u = 0.0
        while u < 1:
            q = min(1.0, max(0.0, u + s.rnd.uniform(-0.008, 0.008)))
            at = lambda t: ((x0 + 24) + (x1 - x0 - 48) * q + (q - 0.5) * 44 * t, -2 - OUT * t - 3, -(head + (EAVES - head) * t))
            blade(s, at(t0), at(t1 + s.rnd.uniform(-0.05, 0.05)), 5.5, (0, -0.75, 0.65))
            u += 0.0075
    s.use(P.rope())  # what binds the straw down
    row = head + (EAVES - head) * 0.55
    s.tube([(x, -OUT * 0.55 - 9 - 0.8 * math.sin(x * 0.4), -row) for x in np.linspace(x0 + 10, x1 - 10, 90)], 1.9, 8)
    pole(s, (x0 + 18, -6, -head + 3), (x1 - 18, -6, -head + 3), 7, 110, [P.bamboo(1), P.bamboo(3)], P.joint())
    fringe(s, x0 + 2, x1 - 2, -EAVES + 3, (13, 21), -OUT + 1, 3.2, 5.0, 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def tuft():
    """One of the fringe's bunches, in the middle of its picture: the Lobby
    hangs it all along the hood's edge, where each stirs on its own."""
    picture, edge = _PLACES["pictures"]["tuft"], HOOD["edge"]
    s = on_wall("tuft", picture["x"] + picture["w"] / 2, edge["y"], 7, out=OUT)
    half = (edge["x1"] - edge["x0"]) / HOOD["tufts"] / 2
    for k in range(50):
        q = s.rnd.random()
        u = (half - 1.5) * (2 * q - 1)
        down = 26 + 9 * math.sin(math.pi * q) + s.rnd.uniform(-4, 3)
        blade(s, (u, -3 - 0.06 * k, 2), (u + s.rnd.uniform(-3, 3), -5 - 0.06 * k, -down), 5.2, (0, -1, 0))
    s.use(P.rope()).tube([(u, -7, 0.5) for u in np.linspace(-half, half, 12)], 1.7, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def sill():
    s = on_wall("sill", 0, 0, 8)
    s.use(P.driftwood()).box(((X0 + X1) / 2, -SHELF / 2 + 8, -(SILL + 5.5)), (X1 - X0 + 62, SHELF + 16, 11), 2.4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _on_the_sill(name, u, out=16.0, seed=1):
    return on_wall(name, u, SILL, seed, out)


def finds():
    """In a picture of their own, in front of the waves: a pink scallop, a
    snail's shell, a jar of sea glass, a potted succulent."""
    s = _on_the_sill("scallop", 214, 12)
    for a in np.linspace(-68, 68, 11):  # a fan of ribs, leaning on the post's side
        r = math.radians(a)
        s.use(P.plain(("#ef8dac", "#f7b4c8")[round((a + 68) / 13.6) % 2], worn=0, rough=0.5))
        s.tube([(0, 0, 3), (9 * math.sin(r), -4.5, 3 + 10 * math.cos(r)), (19 * math.sin(r), -3.5, 3 + 22 * math.cos(r)), (25 * math.sin(r), 0, 3 + 28.5 * math.cos(r))], [1.6, 2.6, 3.7, 3.4], 10)
    s.box((0, -1, 3.2), (14, 6, 6), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = _on_the_sill("whelk", 258, 18)
    s.use(P.plain("#f7ead2", second="#dcb98c", worn=0, rough=0.4))
    a, line, thick = 0.0, [], []
    for k in range(48):
        q = 10.5 * 0.945 ** k
        line.append((q * math.cos(a) * 0.92, -k * 0.16, 11 + q * math.sin(a)))
        thick.append(max(q * 0.52, 0.6))
        a += 0.42
    s.tube(line, thick, 12)
    s.use(P.plain("#e79a86", worn=0)).ball((11.5, -1, 6.5), 1, (4.2, 4.0, 5.6), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    _jar()
    _succulent()


def _jar():
    u = 384
    s = _on_the_sill("sea-glass", u, 18, 3)
    for k, colour in enumerate(("#69c6a0", "#8fd0ec", "#f3cc63", "#7bbfe0", "#a6dfc0", "#f2f7ea", "#5fb58d", "#8fd0ec", "#f3cc63", "#69c6a0", "#7bbfe0")):
        q = k % 4
        s.use(P.glass(colour)).ball(((-6.5, 5.5, -1, 6.5)[q] + (k // 4) * 1.2 - 1, (-4, -5, 3, 2)[q], 4.5 + (k // 4) * 7.0), 4.4, (1.1, 0.8, 0.85), 2, 0.15)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = _on_the_sill("jar", u, 18, 4)
    s.use(P.glass("#dff2f2")).lathe([(13, 0.2), (14, 2), (14, 3.4)], 32)
    s.lathe([(14.2, 30), (13.6, 32.5), (10.5, 35), (10.8, 38)], 32, close=False)
    for side in (-1, 1):
        s.tube([(side * 14, 0, 2), (side * 14.4, 0, 16), (side * 14, 0, 29), (side * 10.8, 0, 34)], 0.9, 8)
    s.use(P.plain("#fdfffb", worn=0)).tube([(-9.6, -10.6, 7), (-9.6, -10.6, 27)], 1.1, 8)
    s.use(P.driftwood()).lathe([(9.8, 36), (10.2, 37), (10.4, 44), (9.4, 45)], 28)
    s.use(P.rope()).tube([(11.4 * math.cos(a), 11.4 * math.sin(a), 35.6) for a in np.linspace(0, TAU, 25)], 1.3, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _succulent():
    s = _on_the_sill("succulent", 460, 18, 5)
    s.use(P.plain("#d57a4c", second="#c0683d", worn=0.3)).lathe([(10.5, 0), (13.5, 17), (16, 17), (16, 23), (13.5, 23), (13, 19)], 32)
    s.use(P.plain("#6a4a33", worn=0)).ball((0, 0, 19), 1, (13, 13, 3), 3)
    for ring, (many, long, up) in enumerate(((9, 19, 0.35), (7, 16, 0.75), (5, 12, 1.15))):
        for k in range(many):
            a = (k + 0.5 * ring) * TAU / many
            out = Vector((math.cos(a) * math.cos(up), math.sin(a) * math.cos(up), math.sin(up)))
            s.use(P.leaf(ring + 1))
            foot = Vector((0, 0, 21 + ring * 1.5))
            s.tube([foot, foot + out * long * 0.4, foot + out * long * 0.75, foot + out * long + Vector((0, 0, 1.5))], [2.2, 4.0, 3.2, 0.4], 10)
    s.use(P.plain(P.PINK, worn=0)).ball((0, 0, 33), 2.4, n=2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for part in (frame, blind, hood, sill):
        part()
