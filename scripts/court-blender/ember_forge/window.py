"""The window over the counter, its middle the court's: a white frame, a
garden and a soft cloud outside, curtains, and a pie cooling on the sill.
Over it and the cupboards runs the plain upper wall."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import SOFT
from noise import mix, rgb, smooth, to_linear

import world_noise as wn
from game_view import place

from . import palette as P
from .backsplash import EAST, OPENING, WEST
from .built import Built
from .cloth import gingham, hang
from .cupboards import GAP
from .pantry import pot

F = np.float32
(X0, X1, LOW), HIGH = OPENING, 350
FACE, SILL = 8, 34
PANES = -20, -14            # the window bars, far enough back for a pie on the sill


def outside():
    """Sky, a cloud on one level foot, and the garden's hedge, painted flat
    and far enough back that the frame stands before it."""
    x, up = np.meshgrid(np.arange(X0 - 20, X1 + 21, 1.5, F), np.arange(HIGH + 20, LOW - 30, -1.5, F))
    sky = mix(rgb("#8ecbf0"), rgb("#dff1f5"), smooth(HIGH, LOW + 30, up))
    fluff = (wn.at(x, up, 22, 881, 4) - 0.5) * 16
    puff = np.full(x.shape, -99.0, F)
    for a, r in ((668, 24), (700, 34), (738, 27), (896, 22), (924, 30), (954, 20)):
        puff = np.maximum(puff, r - np.hypot(x - a, (up - 272) * 1.15))
    body = smooth(-5, 9, puff + fluff) * smooth(262, 276, up + fluff * 0.3)
    cloud = mix(rgb("#cfd6ea"), rgb("#fffaf0"), smooth(266, 300, up + fluff * 0.4))
    colour = mix(sky, cloud, 0.92 * body)
    for level, size, tone, lit, seed in ((216, 30, "#9cc98a", "#b9dba0", 1), (190, 22, "#74ae67", "#97c87c", 2)):
        top = level + (wn.at(x, x * 0, size * 2.4, 882 + seed, 3) - 0.5) * 44
        leafy = wn.at(x, up, 9, 890 + seed, 3)
        colour = mix(colour, mix(rgb(tone), rgb(lit), smooth(0.40, 0.66, leafy)), smooth(top + 3, top - 3, up + (leafy - 0.5) * 10))
    points = np.stack([np.broadcast_to(np.asarray(v, F), x.shape) for v in place(x, np.full_like(x, -30), up)], -1).reshape(-1, 3)
    i = np.arange(x.size).reshape(x.shape)
    faces = np.stack([i[1:, :-1], i[1:, 1:], i[:-1, 1:], i[:-1, :-1]], -1).reshape(-1, 4)
    m = kit.tinted("outside", rough=1.0)
    shader = kit.Nodes(m).shader
    shader.inputs["Emission Strength"].default_value = 0.42
    m.node_tree.links.new(next(n for n in m.node_tree.nodes if n.type == "ATTRIBUTE").outputs[0], shader.inputs["Emission Color"])
    kit.stand(kit.raw_mesh("outside", points, faces, m, to_linear(np.clip(colour, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=SOFT)


def frame():
    s = Built("window")
    white = P.lacquer_white()
    s.use(white)
    s.block(X0 - 14, X0 + 4, -24, FACE + 5, LOW - 4, HIGH + 14, 0.02)
    s.block(X1 - 4, X1 + 14, -24, FACE + 5, LOW - 4, HIGH + 14, 0.02)
    s.block(X0 - 14, X1 + 14, -24, FACE + 5, HIGH - 4, HIGH + 14, 0.02)
    s.block(796, 804, *PANES, LOW, HIGH, 0.014)
    for x in (X0 + (796 - X0) / 2, 804 + (X1 - 804) / 2):
        s.block(x - 2.2, x + 2.2, *PANES, LOW, HIGH, 0.008)
    s.block(X0, X1, *PANES, LOW + 112, LOW + 118, 0.01)
    # The sill: a marble board on a white rail.
    s.block(X0 - 20, X1 + 20, FACE, SILL - 8, LOW - 14, LOW - 5, 0.012)
    s.use(P.hue("#e6dfd7", second="#d9d0ca", rough=0.3, mottle=0.05, grain=9, bump=0.03, worn=0.4, vary=0)).block(X0 - 26, X1 + 26, -26, SILL, LOW - 6, LOW, 0.018)
    s.done()


def curtains():
    """Lemon gingham, drawn aside and tied, a scalloped strip over both."""
    for side in (-1, 1):
        edge = X0 - 8 if side < 0 else X1 + 8
        u, v = np.meshgrid(np.linspace(0, 1, 70), np.linspace(0, 1, 90))
        # How far the cloth reaches in: full at the rod, gathered at the tie, loose below.
        reach = 92 * (1 - v) ** 0.9 + 24 + 20 * smooth(0.72, 1, v) - 8 * np.exp(-(((v - 0.70) / 0.07) ** 2))
        fold = np.sin(u * 7 * 2 * np.pi)
        x = edge - side * u * reach
        hang(f"curtain-{side}", x, FACE + 9 + 3.4 * fold, HIGH + 2 - v * (HIGH - LOW - 12), gingham(u * 120, v * 190, 7, "#f3cd62"))
        s = Built(f"tie-{side}")
        up = HIGH + 2 - 0.70 * (HIGH - LOW - 12)
        s.use(P.plain("#f2a9bd")).rod([(edge + side * 2, FACE + 14, up), (edge - side * 14, FACE + 17, up - 2), (edge - side * 29, FACE + 13, up)], 2.6, 8)
        s.done()
    u, v = np.meshgrid(np.linspace(0, 1, 300), np.linspace(0, 1, 16))
    wide = X1 - X0 + 30
    drop = 26 + 7 * np.abs(np.sin(u * 14 * np.pi))
    hang("valance", X0 - 15 + u * wide, FACE + 17 + 2.4 * np.sin(u * 42 * np.pi), HIGH + 8 - v * drop, gingham(u * wide, v * drop, 7, "#f3cd62"))
    # A rose box over them hides the rod and closes the gap to the cupboards.
    s = Built("pelmet")
    s.use(P.lacquer(1)).block(*GAP, FACE - 4, FACE + 24, HIGH - 2, HIGH + 15, 0.02)
    s.done()


def pie():
    """Cherry pie, its crust woven on top, in the middle of the sill."""
    s, x, y, up = Built("pie"), 800, 11, LOW
    s.use(P.china("#9fdcc9")).round(x, y, [(22, up), (31, up + 9), (34, up + 10), (31, up + 10)], 48)
    s.use(P.fruit(P.JAM, "#b23c50")).round(x, y, [(30, up + 8), (29, up + 11.5), (0.1, up + 13)], 40)
    s.use(P.plain("#e2ac66", second="#cf9450", mottle=0.12))
    for k in range(26):
        t = 2 * math.pi * k / 26
        s.orb(x + 30.5 * math.cos(t), y + 30.5 * math.sin(t) * 0.65, up + 11, 4.3, (1, 1, 0.8), 2)
    for k in range(-2, 3):
        a, half = k * 10.5, math.sqrt(29 ** 2 - (k * 10.5) ** 2)
        for p, q in (((x + a, y - half * 0.65), (x + a, y + half * 0.65)), ((x - half, y + a * 0.65), (x + half, y + a * 0.65))):
            s.rod([(*p, up + 11.5), ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, up + 14.5), (*q, up + 11.5)], 2.3, 8)
    s.done()


def upper_wall():
    """Above the cupboards: plaster, a picture rail, and what is kept up there."""
    s = Built("upper-wall")
    s.use(P.plain(P.WALL, mottle=0.03)).block(WEST, EAST, FACE - 8, FACE - 1, 340, 640, 0.002)
    for a, b in ((WEST, X0 - 10), (X1 + 10, EAST)):
        s.block(a, b, FACE - 8, FACE - 1, 150, 345, 0.002)
    s.use(P.lacquer_white()).block(WEST, EAST, FACE - 2, FACE + 4, 448, 458, 0.02)
    s.done()


def stand():
    outside()
    frame()
    curtains()
    pie()
    s = Built("sill-pots")
    pot(s, 690, 16, LOW, 15, 21, "#d98a62", 46, 3)
    pot(s, 908, 16, LOW, 13, 17, "#c3b3f0", 30, 4)
    s.done()
    upper_wall()
