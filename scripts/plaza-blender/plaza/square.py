"""The fountain square: rings of cut limestone round a compass star inlaid in
the elements' colors, eight enamel medallions, a darker border and a kerb.
Radii are px along the square's long side, as on the map."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import place
from kinds import LITTLE
from noise import mix, rgb

from . import palette as P
from .stones import lay

TAU = math.tau
FIRST, RING, STONE = 100, 30, 46        # the first ring, how wide each is, a paver's length
BORDER = 30                             # the darker ring along the kerb
STAR = (128, 226, 25)                   # from, to, half as wide where it starts
MEDALLION = 70                          # in from the edge


class Square:
    def __init__(self, square):
        self.at, self.r = (square["x"], square["y"]), square["rx"]
        self.flat = square["ry"] / square["rx"]

    def px(self, r, a):
        """Ring and angle to the game's px."""
        return np.stack([self.at[0] + np.asarray(r) * np.cos(a), self.at[1] + np.asarray(r) * np.sin(a) * self.flat], -1)

    def segment(self, r0, r1, a0, a1, joint=1.5, steps=4):
        """A stone's outline between two rings and two angles."""
        inner, outer = r0 + joint, r1 - joint
        a = lambda r: np.linspace(a0 + joint / r, a1 - joint / r, steps + 1)
        return np.concatenate([self.px(outer, a(outer)), self.px(inner, a(inner))[::-1]])


def limestone(colors):
    return [kit.hue(c, second=colors[(i + 2) % len(colors)], mottle=0.055, grain=7, bump=0.10, worn=0.16, vary=0) for i, c in enumerate(colors)]


def uneven(r, n):
    """A ring's cuts: some stones longer than others, as they came."""
    long = r.uniform(0.72, 1.30, n)
    cuts = r.random() * TAU + np.concatenate([[0], np.cumsum(long)]) / long.sum() * TAU
    return zip(cuts, cuts[1:])


def pavers(sq, r):
    s = kit.Shape("pavers", 5)
    field, border, kerb = limestone(P.PAVERS), limestone(P.BORDER), limestone(P.KERB)
    ring = lambda r0, r1, long, stones, up, rough=0.35, joint=1.5, **how: [
        lay(s.use(stones[int(r.integers(len(stones)))]), sq.segment(r0, r1, a0, a1, joint), up + r.uniform(-rough, rough), **how)
        for a0, a1 in uneven(r, round(TAU * r1 / long))]
    edge = sq.r - BORDER
    turns = round((edge - FIRST) / RING)
    for j in range(turns):
        r0, r1 = (FIRST + (edge - FIRST) * k / turns for k in (j, j + 1))
        ring(r0, r1, STONE, field, 2.0)
    ring(edge, sq.r, 38, border, 2.0)
    ring(sq.r, sq.r + 12, 58, kerb, 4.6, rough=0, joint=0.7, edge=1.8, worn=1.1, deep=8)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def bed(sq):
    """The grout everything lies in, and the soil the kerb is set in."""
    s = kit.Shape("grout").use(kit.hue(P.GROUT, mottle=0.12, bump=0.3, worn=0, vary=0))
    a = np.linspace(0, TAU, 129)
    rows = [[(*xy, 0) for xy in zip(*place(*sq.px(r, a).T)[:2])] for r in (1, 90, 200, sq.r + 11)]
    s.sheet([[(x, y, float(place(0, 0, 0.6)[2])) for x, y, _ in row] for row in rows][::-1])
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def star(sq):
    """Eight rays in small tiles, each half in light and half in shade, set
    between fine strips of brass: a tint of the stone, not a color on it."""
    s = kit.Shape("star", 6)
    r0, r1, half = STAR
    brass = kit.hue(P.between(P.BRASS, P.PAVERS[0], 0.40), rough=0.5, metal=0.0, mottle=0.06, worn=0.2, vary=0)
    tiles = 6
    for i, color in enumerate(P.ELEMENTS):
        a = i * TAU / 8 - TAU / 4
        way, side = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)])
        at = lambda r, w: np.array(sq.at) + (way * r + side * w) * (1, sq.flat)
        wide = lambda r: half * (r1 - r) / (r1 - r0)
        s.use(brass)
        lay(s, [at(r0 - 2, -wide(r0) - 2.6), at(r1 + 7, 0), at(r0 - 2, wide(r0) + 2.6)], 2.9, edge=0.7, worn=0.8)
        for hand in (-1, 1):
            # The light comes from the upper left: a ray's side that turns to it is paler.
            lit = -(side * hand).sum() > 0
            calm = mix(rgb(color), rgb(P.PAVERS[0]), 0.66) * (1.01 if lit else 0.90)
            s.use(kit.hue(P.to_hex(calm), rough=0.6, mottle=0.06, grain=6, bump=0.06, worn=0.1, vary=0))
            cuts = np.linspace(r0, r1, tiles + 1)
            for q0, q1 in zip(cuts, cuts[1:]):
                q1 = q1 - 1.1
                ring = [at(q0, 0.6 * hand), at(q1, 0.6 * hand), at(q1, max(0.7, wide(q1)) * hand), at(q0, wide(q0) * hand)]
                lay(s, ring[:: hand], 3.5, edge=0.8, worn=0.6)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def medallions(sq):
    """A round of enamel for each element, in a collar of pale stone."""
    s = kit.Shape("medallions", 7)
    r = sq.r - MEDALLION
    round_ = lambda c, q: np.stack([c[0] + q * np.cos(np.linspace(0, TAU, 40, endpoint=False)), c[1] + q * np.sin(np.linspace(0, TAU, 40, endpoint=False)) * sq.flat], -1)
    collar = kit.hue("#efe6d2", mottle=0.05, bump=0.08, worn=0.2, vary=0)
    brass = kit.hue(P.BRASS, rough=0.5, mottle=0.06, worn=0.2, vary=0)
    for i, color in enumerate(P.ELEMENTS):
        c = sq.px(r, i * TAU / 8 - TAU / 4)
        lay(s.use(collar), round_(c, 25), 3.6, edge=2.6, worn=1.4)
        lay(s.use(brass), round_(c, 17), 4.4, edge=1.2, worn=0.9)
        lay(s.use(kit.hue(color, rough=0.28, mottle=0.05, bump=0.0, worn=0, vary=0)), round_(c, 14.6), 5.0, edge=4, worn=1.5, dome=1.8)
    return kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def pave(layout):
    sq = Square(layout["square"])
    return [bed(sq), pavers(sq, np.random.default_rng(21)), star(sq), medallions(sq)]
