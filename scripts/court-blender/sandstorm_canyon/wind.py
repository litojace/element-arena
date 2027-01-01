"""The two lanes the wind blows along (the court's hazards): loose pale sand
that shows at rest which way it pushes. Its ripples run in tongues downwind,
every pebble drags a tail of sand, and the far end is heaped up."""
from dataclasses import dataclass

import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from sand import ripples

from . import palette as P

HEAP = 58          # px at the downwind end over which the sand is heaped up
TONGUE = 34        # how wide a ripple's tongue is (px down the picture)


@dataclass(frozen=True)
class Pebble:
    x: float
    y: float
    big: float     # px
    way: int       # 1: the wind blows right, -1: left
    tail: float    # how long the sand behind it (px)


def ways(hazards):
    return [(h["rect"], 1 if h["push"]["x"] > 0 else -1) for h in hazards]


def inside(x, y, r):
    """How far inside a lane a point lies (px; outside: below 0)."""
    return np.minimum.reduce([x - r["x"], r["x"] + r["w"] - x, y - r["y"], r["y"] + r["h"] - y])


def lanes(x, y, hazards):
    return np.maximum.reduce([inside(x, y, r) for r, _ in ways(hazards)] or [np.full_like(x, -999)])


def pebbles(hazards):
    """Pebbles in each lane, spread along it: seldom two side by side."""
    out = []
    for k, (r, way) in enumerate(ways(hazards)):
        roll = np.random.default_rng(61 + k)
        n = 11
        for i in range(n):
            big = 2.2 + 3.6 * float(roll.random()) ** 1.7
            x = r["x"] + 46 + (r["w"] - 130) * (i + float(roll.uniform(0.1, 0.9))) / n
            out.append(Pebble(x, r["y"] + 13 + (r["h"] - 26) * float(roll.random()), big, way, big * float(roll.uniform(8, 13))))
    return out


def tails(x, y, stones, colour, up):
    """Sand left in the lee of each pebble, and the scour before it."""
    for p in stones:
        u, v = (x - p.x) * p.way / p.tail, (y - p.y) / (p.big * 1.05)
        body = smooth(1.0, 0.55, np.abs(v) / np.clip(1 - u, 0.05, 1) ** 0.8) * smooth(-0.02, 0.05, u) * smooth(1.0, 0.45, u)
        under = smooth(1.0, 0.55, np.abs(v - 0.9) / np.clip(1.1 - u, 0.05, 1)) * smooth(0.0, 0.1, u) * smooth(1.0, 0.5, u)
        scour = np.exp(-(((x - p.x) * p.way + p.big * 1.5) / (p.big * 1.1)) ** 2 - (v / 1.3) ** 2)
        colour = mix(colour, rgb(P.LOOSE_DEEP), np.clip(under * 0.55 + scour * 0.55, 0, 1))
        colour = mix(colour, rgb(P.TAIL), body * 0.85)
        up = up + body * p.big * 0.3
    return colour, up


def lane(x, y, r, way):
    """One lane's sand: how much of it covers each point, its color, its height."""
    long, wide = (x - r["x"]) if way > 0 else (r["x"] + r["w"] - x), y - r["y"]
    ends, sides = np.minimum(long, r["w"] - long), np.minimum(wide, r["h"] - wide)
    corner = np.hypot(np.maximum(0, 24 - ends), np.maximum(0, 24 - sides * 1.4))
    edge = np.where(corner > 0, np.minimum(np.minimum(ends, sides * 1.4), 24 - corner), np.minimum(ends, sides * 1.4))
    # Along its sides the edge is only a little frayed; upwind, where the sand
    # is taken from, it ends in thin streaks.
    edge = edge + (wn.at(x / 2.6, y, 17, 403, 3) - 0.5) * 9 + smooth(46, 0, long) * (wn.at(x / 9, y, 9, 404, 2) - 0.62) * 46
    # Tongues: each ripple's middle runs ahead of its ends, down the wind.
    row = wide / TONGUE + (wn.at(x, y, 190, 405, 2) - 0.5) * 1.6
    middle = 1 - (2 * (row - np.floor(row)) - 1) ** 2
    run = long - 11 * middle + (wn.at(x, y, 70, 406, 3) - 0.5) * 26
    wave = ripples(run, 17, 0.74)
    bare = smooth(0.62, 0.44, wn.at(x / 3, y, 60, 407, 3))
    streak = smooth(0.55, 0.72, wn.at(x / 11, y, 8, 408, 3))
    sand = mix(rgb(P.LOOSE), rgb(P.LOOSE_LIT), np.clip(wave * 0.55 * bare + streak * 0.55, 0, 1))
    sand = mix(sand, rgb(P.LOOSE_DEEP), smooth(0.40, 0.0, wave) * 0.42 * bare)
    # The heap downwind: a lit back, and a short shaded front in three bows.
    front = r["w"] - long - 9 * (1 - np.abs(np.sin(np.pi * wide / (r["h"] / 3))) ** 0.7)
    heap = smooth(HEAP, 8, front) * smooth(-1, 5, front)
    sand = mix(sand, rgb(P.TAIL), heap * 0.65)
    sand = mix(sand, rgb(P.LOOSE_DEEP), smooth(8, 3, front) * smooth(-7, 0, front) * 0.75)
    # A lit rim all round, dark at its foot.
    sand = mix(sand, rgb(P.TAIL), smooth(-1, 3, edge) * smooth(10, 4, edge) * 0.24)
    cover = smooth(-2 - 5 * smooth(60, 10, long), 3 + 9 * smooth(60, 10, long), edge)
    foot = smooth(-9, -2, edge) * smooth(3, -1, edge)
    return cover, foot, sand, cover * (0.8 + 0.7 * wave * bare + 3.5 * heap)


def wind(x, y, hazards, colour, up):
    """Lays the lanes over the ground."""
    for r, way in ways(hazards):
        cover, foot, sand, high = lane(x, y, r, way)
        near = inside(x, y, r) > -30
        colour = mix(colour * (1 - 0.10 * (foot * near))[..., None], sand, cover * near * 0.95)
        up = up + high * near
    return tails(x, y, pebbles(hazards), colour, up)
