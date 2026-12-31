"""What people built between the Vale's props: the mine's track, from its mouth
to the cart, and the yards the gladiators train in. Both follow from where the
layout puts the mine, the cart and the dummies.
"""
import math
from dataclasses import dataclass

import numpy as np

import kit
from camera import GROUND, UNIT
from kinds import PAVING, THING

from .props import cloth, iron, rope, wood

# ---- the mine's track, in Blender units
GAUGE = 0.115      # from its middle to a rail
SLEEPERS = 0.155   # from one to the next
BEND = 0.34        # how wide it turns out of the mine
PAST = 0.56        # how far it runs on past the cart


def track_line(terrain, layout):
    """The track's middle, as points about 0.04 apart: out of the mine's
    mouth, round to the road and along it to just past the cart."""
    spot = {p["kind"]: p for p in layout["placements"] if p["kind"] in ("tunnel", "cart")}
    mx, my, _ = terrain.foot(spot["tunnel"]["x"], spot["tunnel"]["y"])
    cx, cy, _ = terrain.foot(spot["cart"]["x"], spot["cart"]["y"])
    turn = np.linspace(0, math.pi / 2, 14)
    down = min(BEND, my - cy)
    bend = np.stack([mx + BEND * (1 - np.cos(turn)), my - down * np.sin(turn)], -1)
    x = np.arange(bend[-1, 0] + 0.04, cx + PAST, 0.04)
    u = np.clip((x - bend[-1, 0]) / (cx - 0.5 - bend[-1, 0]), 0, 1)
    along = np.stack([x, bend[-1, 1] + (cy - bend[-1, 1]) * (3 * u ** 2 - 2 * u ** 3)], -1)
    return np.concatenate([[(mx, my + 0.08)], bend, along])


def lay_track(terrain, line):
    """Two rails on sleepers along the line, a stop of timber at its end."""
    s = kit.Shape("track")
    way = np.gradient(line, axis=0)
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    side = np.stack([-way[:, 1], way[:, 0]], -1)
    gone = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))])
    at = lambda d, off=0.0: [float(np.interp(d, gone, line[:, i] + side[:, i] * off)) for i in (0, 1)]
    # one level across: the bed is packed under it, whatever the grass does
    level = lambda d: float(np.mean([terrain.ground(*at(d, off)) for off in (-GAUGE, 0, GAUGE)]))
    turn = lambda d: math.atan2(*(float(np.interp(d, gone, way[:, i])) for i in (1, 0)))
    s.use(wood(2))
    for d in np.arange(0.03, gone[-1], SLEEPERS):
        s.box((*at(d), level(d) + 0.012), (0.052, GAUGE * 3.1, 0.034), 0.008, (0, 0, turn(d) + s.rnd.uniform(-0.05, 0.05)))
    s.use(iron())
    for off in (-GAUGE, GAUGE):
        s.tube([(*at(d, off), level(d) + 0.044) for d in gone], 0.0125, 6)
    end = gone[-1]
    s.move((*at(end), level(end)), (0, 0, turn(end)))
    s.use(wood(1)).box((0, 0, 0.115), (0.07, GAUGE * 3.4, 0.085), 0.014)
    for off in (-GAUGE, GAUGE):
        s.use(wood()).box((0.01, off, 0.07), (0.075, 0.06, 0.18), 0.012)
        s.tube([(0.16, off, 0.0), (0.03, off, 0.12)], 0.022, 7)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)  # a light pen: it lies in the ground


# ---- the training yards
@dataclass(frozen=True)
class Yard:
    """A yard's middle and half-sizes on the ground, and its things' scale."""
    x: float
    y: float
    a: float
    b: float
    k: float

    def out(self, x, y):
        """How far out a point lies: 1 at the fence."""
        return np.maximum(np.abs(x - self.x) / self.a, np.abs(y - self.y) / self.b)

    def box(self):
        """What it takes up in the picture (x0, x1, top, foot)."""
        return ((self.x - self.a) * UNIT, (self.x + self.a) * UNIT, GROUND.row(self.y + self.b, 0.4), GROUND.row(self.y - self.b) + 8)


def yards(layout):
    """One round every dummy: it stands to the left, a rack to the right."""
    return tuple(
        Yard(p["x"] / UNIT + 0.31, GROUND.y_at(p["y"]) + 0.74, 0.73, 0.82, p["k"])
        for p in layout["placements"] if p["kind"] == "dummy")


def rail_fence(s, points, k):
    """Posts at the points, two rails lashed to them."""
    posts = []
    for x, y, z in points:
        h, lean = 0.36 * k * s.rnd.uniform(0.95, 1.05), s.rnd.uniform(-0.015, 0.015)
        s.use(wood()).tube([(x, y, z - 0.08), (x + lean, y, z + h)], [0.036 * k, 0.030 * k], 8)
        s.use(wood(1)).lathe([(0.030 * k, 0), (0.004, 0.045 * k)], 8, (x + lean, y, z + h))
        posts.append((x, y, z))
    for up in (0.14, 0.27):
        for (x0, y0, z0), (x1, y1, z1) in zip(posts, posts[1:]):
            long = math.hypot(x1 - x0, y1 - y0)
            ex, ey = (x1 - x0) / long * 0.045 * k, (y1 - y0) / long * 0.045 * k
            q = [up * k + s.rnd.uniform(-0.008, 0.008) for _ in (0, 1)]
            s.use(wood(1)).tube([(x0 - ex, y0 - ey - 0.034 * k, z0 + q[0]), ((x0 + x1) / 2, (y0 + y1) / 2 - 0.034 * k, (z0 + z1) / 2 + sum(q) / 2 - 0.006), (x1 + ex, y1 + ey - 0.034 * k, z1 + q[1])], [0.019 * k, 0.021 * k, 0.017 * k], 7)
        s.use(rope())
        for x, y, z in posts:
            s.tube([(x + 0.038 * k * math.cos(a), y - 0.018 * k + 0.042 * k * math.sin(a), z + up * k) for a in np.linspace(0, math.tau, 9)], 0.007 * k, 5)


def gate_post(s, x, y, z, k):
    """A stouter post at the yard's open front, a gilt knob on it."""
    h = 0.50 * k
    s.use(wood(1)).tube([(x, y, z - 0.08), (x, y, z + h)], [0.050 * k, 0.042 * k], 9)
    s.use(rope()).tube([(x + 0.047 * k * math.cos(a), y + 0.047 * k * math.sin(a), z + 0.40 * k) for a in np.linspace(0, math.tau, 13)], 0.012 * k, 6)
    s.use(kit.painted("vale-gold", "#f2c14a", rough=0.35, metal=0.5, worn=0.4)).ball((x, y, z + h + 0.03 * k), 0.052 * k, n=2)


def rack(s, k, colour):
    """Practice arms on a rail between two posts: wooden swords and spears,
    a round shield leaning on its foot."""
    for x in (-0.24, 0.24):
        s.use(wood(2)).tube([(x * k, 0, -0.06), (x * k, 0, 0.44 * k)], 0.026 * k, 8)
    s.use(wood(1)).tube([(-0.29 * k, -0.01, 0.38 * k), (0.29 * k, -0.01, 0.38 * k)], 0.020 * k, 7)
    for i, x in enumerate((-0.15, -0.03, 0.09)):
        foot, head = (x * k, -0.13 * k, 0.0), ((x + 0.02) * k, 0.0, (0.66, 0.56, 0.70)[i] * k)
        s.use(wood(i % 2)).tube([foot, head], [0.015 * k, 0.014 * k], 7)
        s.use(iron()).lathe([(0.026 * k, 0), (0.030 * k, 0.03 * k), (0.002, 0.11 * k)], 8, head)
    s.use(cloth(colour)).move((0.17 * k, -0.17 * k, 0.12 * k), (math.radians(72), 0, 0)).lathe([(0.125 * k, 0.0), (0.110 * k, 0.018 * k), (0.004, 0.034 * k)], 26)
    s.use(iron()).lathe([(0.134 * k, -0.012 * k), (0.137 * k, 0.006 * k), (0.122 * k, 0.012 * k)], 26, close=False)
    s.ball((0, 0, 0.036 * k), 0.030 * k, n=2)
    s.move()


def raise_yard(terrain, yard, colour):
    """Its fence on three sides, open to the road between two gate posts."""
    s = kit.Shape("yard", colour)
    on = lambda u, v: (yard.x + yard.a * u, yard.y + yard.b * v, float(terrain.ground(yard.x + yard.a * u, yard.y + yard.b * v)))
    rail_fence(s, [on(-1, v) for v in (-0.9, -0.27, 0.36)] + [on(u, 1) for u in (-1, -0.5, 0, 0.5, 1)] + [on(1, v) for v in (0.36, -0.27, -0.9)], yard.k)
    for u in (-1, 1):
        gate_post(s, *on(u, -1), yard.k)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    arms = kit.Shape("rack", colour)
    rack(arms, yard.k * 1.25, colour)
    kit.stand(arms.mesh(), on(0.46, 0.30), index=THING)
