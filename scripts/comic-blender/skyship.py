"""Skye's dream airship, as the trail map has it (trail-blender/heights/
props.py), seen near: its striped envelope in a nightcap, a round hull with a
gold band, its rail and its wheel. World units; +x is where it flies."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from heights import palette as P
from heights.pillows import cloth
from heights.props import wood
from kinds import THING
from kit import Shape, timber
from ropes import wound
from things import gold, rope

CLOTHS = (P.LILAC, P.CREAM)
STRIPES = 14


class Envelope:
    """Drawn out along x about `at`: half its length `rx`, half its height
    `rz`."""

    def __init__(self, at, rx, rz):
        self.at, self.rx, self.rz = at, rx, rz

    def on(self, u, a, out=0.0):
        """A spot of it: u from -1 to 1 along it, `a` round it (-pi/2 its belly)."""
        r = self.rz * (1 - abs(u) ** 2.3) ** 0.55 + out
        return self.at[0] + u * self.rx, self.at[1] + r * math.cos(a), self.at[2] + r * math.sin(a)

    def stand(self, nightcap=True):
        s = Shape("envelope", 4)
        around = np.linspace(0, math.tau, 97)
        for g in range(STRIPES):
            us = np.linspace(-1 + 2 * g / STRIPES, -1 + 2 * (g + 1) / STRIPES, 9)
            puff = [0.012 * self.rz * math.sin(math.pi * i / 8) for i in range(9)]
            s.use(cloth(CLOTHS[g % 2])).sheet([[self.on(u, a, p) for a in around] for u, p in zip(us, puff)][::-1])
        s.use(gold())
        for g in range(1, STRIPES):
            s.tube([self.on(-1 + 2 * g / STRIPES, a, 0.001) for a in around], 0.0085 * self.rz, 6)
        for u in (-0.70, 0.0, 0.58):
            s.sheet([[self.on(u + du, a, out * self.rz) for a in around] for du, out in ((0.014, 0.0), (0.012, 0.02), (-0.012, 0.02), (-0.014, 0.0))])
        if nightcap:
            self.cap(s)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)

    def cap(self, s):
        around = np.linspace(0, math.tau, 65)
        s.use(cloth(P.PLUM)).sheet([[self.on(u, a, 0.035 * self.rz) for a in around] for u in (0.60, 0.68, 0.76, 0.84, 0.92, 0.985)][::-1])
        x, y, z = self.at[0] + self.rx * 0.97, self.at[1], self.at[2]
        r = self.rz
        s.tube([(x - 0.10 * r, y, z + 0.06 * r), (x + 0.28 * r, y, z + 0.09 * r), (x + 0.58 * r, y, z - 0.09 * r), (x + 0.72 * r, y, z - 0.31 * r)], [0.42 * r, 0.26 * r, 0.14 * r, 0.06 * r], 24)
        s.use(cloth(P.CREAM)).ball((x + 0.74 * r, y, z - 0.42 * r), 0.14 * r, n=4)


class Hull:
    """A round-bellied boat along x, its gunwale at height `at[2]` amidships
    and `rise` higher at both ends."""

    def __init__(self, at, long, wide, deep, rise):
        self.at, self.long, self.wide, self.deep, self.rise = at, long, wide, deep, rise

    def on(self, u, v, side, out=0.0):
        """v from the keel (0) to the gunwale (1); side -1 is toward us."""
        half = self.wide / 2 * max(0.0, 1 - abs(u) ** 2.8) ** 0.75
        top = self.rise * abs(u) ** 2.2
        keel = -self.deep * max(0.0, 1 - abs(u) ** 3.4) ** 0.62 + 0.25 * self.rise * abs(u)
        t = v * math.pi / 2
        return self.at[0] + u * self.long / 2 * (0.90 + 0.10 * v), self.at[1] + side * (half * math.sin(t) ** 0.65 + out), self.at[2] + keel + (top - keel) * (1 - math.cos(t)) ** 0.9

    def side(self, side):
        s = Shape("hull", 6 + side)
        us, planks, d = np.linspace(-1, 1, 41), 6, self.deep
        faced = lambda rows: rows if side < 0 else rows[::-1]
        for p in range(planks):
            v0, v1 = p / planks, min(1.0, (p + 1.15) / planks)
            s.use(timber(("#a4747c", "#93656f")[p % 2], P.WOOD_DARK)).sheet(faced([[self.on(u, v, side, o * d) for u in us] for v, o in ((v0, 0.0), ((v0 + v1) / 2, 0.028), (v1, 0.040), (v1, 0.0))]), smooth=False)
        s.use(timber("#8a5f6c", P.WOOD_DARK)).sheet(faced([[self.on(u, v, side, -0.05 * d) for u in us] for v in (0.3, 0.7, 1.0)])[::-1], smooth=False)
        s.use(gold()).sheet(faced([[self.on(u, v, side, o * d) for u in us] for v, o in ((0.86, 0.03), (0.87, 0.075), (0.94, 0.075), (0.95, 0.03))]))
        s.use(wood(1)).tube([self.on(u, 1.0, side) for u in us], 0.062 * d, 8)
        s.use(cloth(P.BUTTER))
        for u in (-0.55, 0.0, 0.55):  # pillows for fenders
            x, y, z = self.on(u, 0.80, side, 0.11 * d)
            s.ball((x, y, z - 0.06 * d), 0.20 * d, (0.8, 0.45, 1.1), 3)
            s.use(rope(P.BUTTER)).tube([(x, y, z + 0.12 * d), self.on(u, 1.02, side, 0.03 * d)], 0.018 * d, 6)
            s.use(cloth(P.LILAC if u == 0 else P.ROSE))
        kit.stand(s.mesh(), (0, 0, 0), index=THING)

    def deck(self, under):
        """Its boards, `under` the gunwale."""
        s = Shape("hull-deck", 7)
        us = np.linspace(-0.93, 0.93, 30)
        rows = [[(self.on(u, 1.0, side, -0.03)[0], self.on(u, 1.0, side, -0.03)[1], self.at[2] - under) for u in us] for side in (-1, 1)]
        kit.stand(s.use(wood(1)).sheet(rows, smooth=False).mesh(), (0, 0, 0), index=THING)

    def rail(self, side, up, many=15):
        """Turned posts along one gunwale under a round rail."""
        s = Shape("hull-rail", 8)
        for i in range(many):
            u = -0.94 + 1.88 * i / (many - 1)
            x, y, z = self.on(u, 1.0, side)
            s.use(wood(1)).lathe([(0.085 * up, 0), (0.12 * up, 0.18 * up), (0.06 * up, 0.42 * up), (0.10 * up, 0.75 * up), (0.075 * up, up)], 12, (x, y, z))
        line = [self.on(u, 1.0, side) for u in np.linspace(-0.97, 0.97, 41)]
        s.use(wood(0)).tube([(x, y, z + up) for x, y, z in line], 0.095 * up, 10)
        s.use(gold())
        for x, y, z in (line[0], line[-1]):
            s.ball((x, y, z + up), 0.15 * up, n=3)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)


def helm(at, r, turn=1.05):
    """The wheel on its post, seen from the side and a little from behind; `r`
    is its rim's radius."""
    s, hub = Shape("helm", 9), 1.62 * r
    s.use(wood(1)).lathe([(0.42 * r, 0), (0.42 * r, 0.08 * r), (0.26 * r, 0.16 * r), (0.17 * r, 0.30 * r), (0.21 * r, 0.8 * r), (0.15 * r, 1.2 * r), (0.20 * r, hub - 0.2 * r), (0.20 * r, hub + 0.18 * r), (0.10 * r, hub + 0.26 * r)], 28)
    s.use(gold()).lathe([(0.21 * r, 0.30 * r), (0.25 * r, 0.34 * r), (0.21 * r, 0.38 * r)], 28, close=False)
    c, k, off = math.cos(turn), math.sin(turn), 0.27 * r
    spot = lambda a, d, o=off: (d * math.cos(a) * c + o * k, d * math.cos(a) * k - o * c, hub + d * math.sin(a))
    ring = np.linspace(0, math.tau, 65)
    for d, thick, stuff in ((r, 0.075, wood(0)), (0.80 * r, 0.050, wood(1)), (0.90 * r, 0.035, gold())):
        s.use(stuff).tube([spot(a, d) for a in ring], thick * r, 10)
    for i in range(8):
        a = i * math.tau / 8 + 0.2
        s.use(wood(1)).tube([spot(a, d) for d in (0.10 * r, 0.45 * r, 0.80 * r, 1.04 * r, 1.12 * r, 1.26 * r, 1.33 * r)], [0.030 * r, 0.048 * r, 0.034 * r, 0.034 * r, 0.050 * r, 0.058 * r, 0.026 * r], 10)
    s.use(gold()).tube([spot(0, 0, 0.05 * r), spot(0, 0, off + 0.10 * r)], 0.15 * r, 24)
    s.ball(spot(0, 0, off + 0.12 * r), 0.10 * r, n=3)
    kit.stand(s.mesh(), at, index=THING)


def stay(a, b, thick):
    """A taut rope from the envelope to the ship, a few turns where it is made
    fast."""
    s = Shape("stay", 10).use(rope(P.BUTTER))
    s.tube([a, b], thick, 8)
    wound(s, b[0], b[1], [b[2] + thick * i * 1.8 for i in range(4)], 1.6 * thick, thick, 16)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
