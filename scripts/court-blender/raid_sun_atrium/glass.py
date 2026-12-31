"""The glass wall behind the floor: a marble plinth, round-headed windows in
old green iron between columns, a little colored glass in their heads, and the
garden seen through them, faint."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from marblework import arch, column
from noise import mix, rgb, smooth, to_linear

import world_noise as wn
from game_view import UP, place

from . import palette as P
from .greenery import orange_tree
from .stone import bronze, iron, marble, shaded, slab, stand

BAY = 200          # px from one column to the next
BAYS = 6           # windows on each side of the middle one
PLINTH = 24        # how high the plinth stands (drawn px)
WALL = -62         # the row the glass stands on
HALF, TALL = 78, 150  # half a window's width, and its height (px)
BEAM = 184         # where what the columns carry begins


def plinth():
    """A step the length of the house: pale on top, its face in shade."""
    s = kit.Shape("plinth")
    ends = 800 - BAY * (BAYS + 0.5) - 20, 800 + BAY * (BAYS + 0.5) + 20
    x = ends[0]
    while x < ends[1] - 1:
        w = min(150.0, ends[1] - x)
        slab(s, shaded(), (x + 0.2, x + w - 0.2), (-60, -5), (0, PLINTH - 5), 0.012)
        slab(s, marble(0), (x + 0.2, x + w - 0.2), (-84, -2), (PLINTH - 6, PLINTH), 0.018)
        x += w
    slab(s, bronze(), ends, (-6, -3.6), (6, 8.5), 0.004)
    stand(s)


def view(name, x, row, half, foot, top):
    """What a window shows: sky over far trees, and two still, faint gleams."""
    u, v = np.meshgrid(np.linspace(x - half, x + half, 60), np.linspace(foot, top, 90))
    crowns = lambda seed, wide, low, high: low + (high - low) * wn.at(u.astype(np.float32), np.zeros_like(u, np.float32), wide, seed, 4)
    colour = mix(rgb(P.SKY_LOW), rgb(P.SKY_HIGH), smooth(foot + 30, top - 30, v))
    for tone, seed, wide, low, high in ((P.FAR_TREES, 81, 90, 10, 82), (P.NEAR_TREES, 82, 50, -8, 46)):
        edge = foot + crowns(seed, wide, low, high)
        colour = mix(colour, rgb(tone), 0.62 * smooth(edge + 4, edge - 4, v))
    slant = (u - x) + 0.5 * (v - foot)
    gleam = np.maximum(smooth(15, 11, np.abs(slant - 38)), smooth(5, 3, np.abs(slant - 64)))
    colour = mix(colour, rgb("#ffffff"), 0.20 * gleam)
    points = np.stack([np.asarray(p, np.float32) for p in np.broadcast_arrays(*place(u, np.full_like(u, row), v))], -1).reshape(-1, 3)
    i = np.arange(u.size).reshape(u.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    tint = np.concatenate([to_linear(np.clip(colour, 0, 1)), np.ones((*u.shape, 1))], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh(name, points, faces, kit.tinted("seen-through", rough=0.6), tint.astype(np.float32)), (0, 0, 0), index=THING)


def fan(s, x, near, z, r, panes=7):
    """Colored glass in a window's round head, bronze between the panes."""
    ring = lambda k, a: (x + k * r * math.cos(a), z + k * r * math.sin(a))
    for k in range(panes):
        a0, a1 = (math.pi * (k + e) / panes for e in (0.06, 0.94))
        glass = kit.hue(P.STAINED[k % 5], second="#fff6e0", rough=0.2, mottle=0.08, glow=0.05, worn=0, vary=0)
        s.use(glass).slab([ring(0.42, a0), ring(0.93, a0), ring(0.93, (a0 + a1) / 2), ring(0.93, a1), ring(0.42, a1)], near - 0.030, near - 0.012)
    s.use(bronze()).slab([ring(0.34, math.pi * k / 14) for k in range(15)], near - 0.036, near - 0.010)


def window(s, x, half, tall):
    """Iron bars, three panes across and four high, under a fan of color."""
    _, near, low = place(x, WALL, PLINTH)
    a, w, h = x / 100, half / 100, tall / UP
    outer, inner = arch(a, low, w + 0.05, h + 0.05, 24), arch(a, low, w - 0.015, h - 0.015, 24)
    rim = lambda line, y: [(px, y, pz) for px, pz in line[1:] + line[:1]]
    s.use(iron())
    s.sheet([rim(outer, near - 0.05), rim(inner, near - 0.05), rim(inner, near + 0.05)], smooth=False, both=True)
    for k in (-1, 1):
        s.box((a + k * w / 3, near - 0.02, low + (h - w) / 2), (0.034, 0.05, h - w), 0.004)
    for k in range(1, 5):
        s.box((a, near - 0.02, low + (h - w) * k / 4), (2 * w, 0.05, 0.034), 0.004)
    fan(s, a, near, low + h - w, w)


def wall():
    s = kit.Shape("glass-wall")
    for k in range(-BAYS, BAYS + 1):
        x = 800 + BAY * k
        half, tall = (HALF + 6, TALL + 8) if k == 0 else (HALF, TALL)
        view(f"view-{k}", x, WALL - 6, half + 3, PLINTH, PLINTH + tall)
        window(s, x, half, tall)
        # The marble the window is cut into: its two spandrels.
        _, near, low = place(x, WALL, PLINTH)
        for way in (-1, 1):
            line = arch(x / 100, low, (half + 4) / 100, (tall + 4) / UP, 24)[2:]
            curve = [p for p in line if (p[0] - x / 100) * way >= -1e-6]
            side, top = (x + way * BAY / 2) / 100, place(0, 0, BEAM)[2]
            ring = [(x / 100, top), (side, top), (side, low), (curve[0 if way > 0 else -1][0], low)]
            s.use(marble(1)).slab(ring + (curve if way > 0 else curve[::-1]), near - 0.02, near + 0.10)
    for k in range(-BAYS, BAYS + 2):
        x, y, z = place(800 + BAY * (k - 0.5), WALL + 10, PLINTH)
        column(s, x, y, z, 0.105, (BEAM - PLINTH) / UP, marble)
    ends = 800 - BAY * (BAYS + 0.5) - 16, 800 + BAY * (BAYS + 0.5) + 16
    slab(s, marble(0), ends, (WALL - 12, WALL + 20), (BEAM, BEAM + 14), 0.014)
    slab(s, bronze(), ends, (WALL + 19, WALL + 22), (BEAM + 2, BEAM + 5), 0.004)
    slab(s, marble(2), (ends[0] - 6, ends[1] + 6), (WALL - 16, WALL + 26), (BEAM + 14, BEAM + 21), 0.014)
    stand(s)


def roof():
    """Over the wall the roof's bars rise and lean back, sky between them."""
    s = kit.Shape("roof").use(iron())
    foot, top = BEAM + 21, BEAM + 150
    rib = lambda x: [place(x, WALL - 4 - 70 * (1 - math.cos(t)), foot + (top - foot) * math.sin(t)) for t in np.linspace(0, 1.45, 14)]
    for k in range(-BAYS * 2 - 1, BAYS * 2 + 2):
        s.tube(rib(800 + BAY / 2 * k), 0.030, 6)
    for i in (1, 4, 8, 13):
        a, b = rib(800 - BAY * (BAYS + 0.5))[i], rib(800 + BAY * (BAYS + 0.5))[i]
        s.tube([a, b], 0.028, 6)
    stand(s)


def build(nursery):
    plinth()
    wall()
    roof()
    for k in range(-BAYS, BAYS + 2):
        nursery.plant(orange_tree, 800 + BAY * (k - 0.5), -24, PLINTH, 1.12)
