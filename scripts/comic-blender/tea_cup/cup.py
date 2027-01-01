"""The cup: thick grey-white glaze over a small foot, specks from the kiln, two
rings a thumb left; and the tea in it, or run out of it."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kit import hue

import world_noise as wn

R, HIGH, WALL = 300, 372, 26   # its mouth, its height, how thick it is: the picture's units
DEEP, CLEAR = "#84481c", "#f0b458"  # the tea, thick and thin
OUTER = ((0.0, 0), (0.42, 0), (0.45, 0.02), (0.44, 0.085), (0.52, 0.10), (0.66, 0.19), (0.79, 0.34), (0.885, 0.54), (0.945, 0.74), (0.975, 0.88), (0.99, 0.97), (0.965, 1.0))


def shape(unit):
    """Its profile, out and in again: radius and height."""
    outer = [(r * R * unit, h * HIGH * unit) for r, h in OUTER]
    k = WALL * unit
    inner = [(r - k, max(h, 0.16 * HIGH * unit)) for r, h in outer[4:-1]][::-1]
    return outer + [(outer[-1][0] - 0.55 * k, HIGH * unit)] + inner + [(0.0, 0.13 * HIGH * unit)]


def cup(s, unit):
    glaze = hue("#e2d3c2", second="#f0e4d4", rough=0.32, mottle=0.22, grain=9, bump=0.10, worn=0.10, vary=0)
    s.use(glaze).lathe(shape(unit), 96, close=False)
    ring = hue("#a8959a", rough=0.4, worn=0, vary=0)
    for h, r in ((0.80, 0.963), (0.74, 0.946)):
        s.use(ring).lathe([(r * R * unit + 0.0012, (h - 0.007) * HIGH * unit), (r * R * unit + 0.0024, h * HIGH * unit), (r * R * unit + 0.0012, (h + 0.007) * HIGH * unit)], 96, close=False)
    speck = hue("#7a6258", worn=0, vary=0)
    for _ in range(150):
        a, i = s.rnd.uniform(0, math.tau), s.rnd.randrange(5, len(OUTER) - 2)
        u = s.rnd.random()
        r, h = (OUTER[i][k] * (1 - u) + OUTER[i + 1][k] * u for k in (0, 1))
        s.use(speck).ball((r * R * unit * math.cos(a), r * R * unit * math.sin(a), h * HIGH * unit), s.rnd.uniform(0.9, 2.4) * unit, n=1)
    for _ in range(40):
        a, r = s.rnd.uniform(0, math.tau), R - WALL * s.rnd.uniform(0.35, 0.9)
        s.use(speck).ball((r * unit * math.cos(a), r * unit * math.sin(a), HIGH * unit), s.rnd.uniform(0.9, 2.2) * unit, n=1)


def tea_stuff():
    """Wet: each point its own colour, by how deep it is there."""
    m = kit.tinted("tea", rough=0.06)
    m.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.6
    return m


def by_depth(deep):
    a, b = (np.array(kit.linear(c)[:3]) for c in (CLEAR, DEEP))
    return a + (b - a) * np.clip(deep, 0, 1)[..., None] ** 0.7


def sheet(name, x, y, z, deep):
    """Tea of any outline: rows of points, from its middle out."""
    rows, n = x.shape
    i = np.arange((rows - 1) * n).reshape(rows - 1, n)[:, :-1]
    faces = np.stack([i, i + n, i + n + 1, i + 1], -1).reshape(-1, 4)
    co = np.stack([x, y, z], -1).reshape(-1, 3)
    return kit.raw_mesh(name, co, faces, tea_stuff(), by_depth(deep).reshape(-1, 3))


def in_cup(unit):
    """Level, golden where it thins at the wall, climbing it a hair."""
    turn, out = np.linspace(0, math.tau, 145), np.linspace(0, 1, 60)[:, None]
    r = out * 0.845 * R * unit
    z = 0.62 * HIGH * unit + 0.010 * np.clip((out - 0.965) / 0.035, 0, 1) ** 2 + 0 * turn
    return sheet("tea-in-cup", r * np.cos(turn), r * np.sin(turn), np.broadcast_to(z, (60, 145)), np.broadcast_to(np.clip((1 - out) / 0.42, 0, 1), (60, 145)))


def left_in_it(unit):
    """What stays along the wall a lying cup rests on (its -x side): its mouth
    looks a little up, so a pool deep inside that necks down to the thread
    still running over the lip."""
    k = WALL * unit
    along, across = np.linspace(0, 1, 90)[:, None], np.linspace(-1, 1, 41)
    h = 0.40 + 0.614 * along
    radius = np.interp(h, [p[1] for p in OUTER], [p[0] for p in OUTER]) * R * unit - k * np.interp(h, (0.97, 0.99, 1.004, 1.014), (1.0, 0.85, 0.5, 0.0))
    inside = np.clip((1.0 - h) / 0.36, 0, 1)
    d = (0.030 + 0.11 * inside ** 2.6) * R * unit * np.clip(along / 0.30, 0, 1) ** 0.5
    half = np.sqrt(np.clip(radius ** 2 - (radius - d) ** 2, 0, None))
    x, y, z = np.broadcast_to(-(radius - d), (90, 41)), half * across, np.broadcast_to(h * HIGH * unit, (90, 41))
    return sheet("tea-left", x[:, ::-1], y[:, ::-1], z[:, ::-1], np.clip((1 - np.abs(across)) / 0.6, 0, 1) * np.ones((90, 1)) * 0.8)


def puddle(unit, long, wide):
    """Run out over the boards to the left of where it starts, a drop thick."""
    turn, out = np.linspace(0, math.tau, 361), np.linspace(0, 1, 70)[:, None]
    loose = np.clip((1 - np.cos(turn)) * 0.9, 0, 1)
    edge = 1 + (wn.at(np.cos(turn)[None] * 1.7 + 9, np.sin(turn)[None] * 1.7 + 4, 0.8, 63, 2)[0] - 0.5) * 0.9 * loose
    edge[-1] = edge[0]
    x, y = out * np.cos(turn) * long * unit * edge, out * np.sin(turn) * wide * unit * edge
    z = 0.016 * np.clip(1 - out ** 14, 0, 1) ** 0.5 + 0.0006 + 0 * turn
    return sheet("tea-spilt", x, y, np.broadcast_to(z, x.shape), np.broadcast_to(np.clip((1 - out) / 0.75, 0, 1) * 0.9 + 0.1, x.shape))
