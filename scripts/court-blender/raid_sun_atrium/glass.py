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
from .window import frame, panes

BAY = 200          # px from one column to the next
BAYS = 6           # windows on each side of the middle one
PLINTH = 24        # how high the plinth stands (drawn px)
WALL = -44         # the row the glass stands on
HALF, TALL = 78, 114  # half a window's width, and its height (px)
BEAM = 148         # where what the columns carry begins


def plinth():
    """A step the length of the house: pale on top, its face in shade."""
    s = kit.Shape("plinth")
    ends = 800 - BAY * (BAYS + 0.5) - 20, 800 + BAY * (BAYS + 0.5) + 20
    x = ends[0]
    while x < ends[1] - 1:
        w = min(150.0, ends[1] - x)
        slab(s, shaded(), (x + 0.2, x + w - 0.2), (-60, -5), (0, PLINTH - 5), 0.012)
        slab(s, marble(0), (x + 0.2, x + w - 0.2), (-66, -2), (PLINTH - 6, PLINTH), 0.018)
        x += w
    slab(s, bronze(), ends, (-6, -3.6), (6, 8.5), 0.004)
    stand(s)


def bright():
    """The garden in full noon sun: it shines a little of itself, for the wall
    it is seen through lies in shade."""
    m = kit.tinted("seen-through", rough=0.6)
    tree = m.node_tree
    glow = tree.nodes["Principled BSDF"].inputs
    tint = next(n for n in tree.nodes if n.type == "ATTRIBUTE").outputs[0]
    tree.links.new(tint, glow["Emission Color"])
    glow["Emission Strength"].default_value = 0.34
    return m


def view(name, x, row, half, foot, top):
    """What a window shows: sky over far trees, and two still, faint gleams."""
    u, v = np.meshgrid(np.linspace(x - half, x + half, 60), np.linspace(foot, top, 90))
    crowns = lambda seed, wide, low, high: low + (high - low) * wn.at(u.astype(np.float32), np.zeros_like(u, np.float32), wide, seed, 4)
    colour = mix(rgb(P.SKY_LOW), rgb(P.SKY_HIGH), smooth(foot + 30, top - 30, v))
    for tone, seed, wide, low, high in ((P.FAR_TREES, 81, 90, 8, 62), (P.NEAR_TREES, 82, 50, -8, 34)):
        edge = foot + crowns(seed, wide, low, high)
        colour = mix(colour, rgb(tone), 0.62 * smooth(edge + 4, edge - 4, v))
    slant = (u - x) + 0.5 * (v - foot)
    gleam = np.maximum(smooth(15, 11, np.abs(slant - 38)), smooth(5, 3, np.abs(slant - 64)))
    colour = mix(colour, rgb("#ffffff"), 0.20 * gleam)
    points = np.stack([np.asarray(p, np.float32) for p in np.broadcast_arrays(*place(u, np.full_like(u, row), v))], -1).reshape(-1, 3)
    i = np.arange(u.size).reshape(u.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    tint = np.concatenate([to_linear(np.clip(colour, 0, 1)), np.ones((*u.shape, 1))], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh(name, points, faces, bright(), tint.astype(np.float32)), (0, 0, 0), index=THING)


def wall():
    s = kit.Shape("glass-wall")
    for k in range(-BAYS, BAYS + 1):
        x = 800 + BAY * k
        half, tall = (HALF + 6, TALL + 8) if k == 0 else (HALF, TALL)
        view(f"view-{k}", x, WALL - 6, half + 3, PLINTH, PLINTH + tall)
        panes(s, *frame(s, x, WALL, PLINTH, half, tall), first=k)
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
        nursery.plant(orange_tree, 800 + BAY * (k - 0.5), -17, PLINTH, 0.98)
