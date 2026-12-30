"""Trail's End near us: the road the cast stands on, the meadow behind it, the
hills, and what stands along them. Tall things keep outside the span the cast
stands in (vale-frame.ts CAST); behind the cast only what lies low and far.
"""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import GROUND, LITTLE, PAVING, THING
from noise import smooth, to_linear
from terrain import grass
from vale import palette as P
from vale import props

from . import things
from .ground import END, FAR_EDGE, NEAR_EDGE, Lie, colours, heights, path_half, path_x, road_y
from .views import PANEL

F = np.float32
CAST = (1000, 2540)  # units across the picture
COLUMNS, ROWS = 2300, 1100


def on(x, y):
    return float(x), float(y), float(heights([[x]], [[y]])[0, 0])


class Place:
    """Stands things by where they show: so many units across, so far away."""

    def __init__(self, camera):
        self.camera, self.r, self.meshes = camera, np.random.default_rng(12), {}

    def at(self, unit, away):
        return on(*self.camera.spot(unit, away))

    def mesh(self, make, seed):
        key = make.__name__, seed
        if key not in self.meshes:
            self.meshes[key] = make(seed)
        return self.meshes[key]

    def stand(self, make, seed, unit, away, size=1.0, turn=0.0, index=THING, mirror=False, sink=0.0):
        x, y, z = self.at(unit, away)
        return kit.stand(self.mesh(make, seed), (x, y, z - sink), size, turn, index, mirror)


def lay_ground(camera, reach):
    """The ground as a sheet cut as fine as the picture is: rows by how low
    they show, columns across, past both sides so that what stands there still
    throws its shade in."""
    low, far = reach
    near = np.geomspace(low, 30, ROWS * 2 // 3)
    away = np.concatenate([near, np.geomspace(30, far, ROWS - len(near) + 1)[1:]])
    units = np.linspace(-500, 4100, COLUMNS)
    side = (units[None] - 1800) / camera.focal * away[:, None]
    c, s = math.cos(camera.turn), math.sin(camera.turn)
    x, y = camera.x + side * c - away[:, None] * s, camera.y + side * s + away[:, None] * c
    lie = Lie(x, y)
    z = heights(x, y, lie)
    col, _ = colours(x, y, lie)
    i = np.arange(x.size).reshape(x.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    me = kit.raw_mesh("ground", np.stack([x, y, z], -1).reshape(-1, 3), faces, earth(), to_linear(col).reshape(-1, 3))
    kit.stand(me, (0, 0, 0), index=GROUND)


def earth():
    """The trail map's ground, wearing the colours of its corners."""
    m = kit.D.materials.new("earth")
    n = kit.Nodes(m)
    at = n.add("NewGeometry").outputs["Position"]
    grit = n.add("TexNoise", {"Vector": at, "Scale": 11, "Detail": 7}).outputs[0]
    col = n.add("HueSaturation", {"Color": n.add("Attribute", attribute_name="tint").outputs[0], "Value": n.ramp(grit, 0.3, 0.7, 0.92, 1.08)}).outputs[0]
    ao = n.add("AmbientOcclusion", {"Distance": 0.5}, samples=8).outputs["AO"]
    n.set("Base Color", n.blend(col, kit.linear("#3f2a2c"), n.ramp(ao, 0.82, 0.25, 0, 0.6)))
    n.set("Normal", n.add("Bump", {"Height": grit, "Strength": 0.35, "Distance": 0.05}).outputs[0])
    n.set("Roughness", 0.95)
    n.set("Specular IOR Level", 0.12)
    return m


# Where the grass is nibbled or trodden short: across, away, how far round.
SHORT = ((1350, 18.5, 0.9), (1215, 20.0, 0.9), (2085, 19.0, 0.9), (1470, 23.0, 0.9), (1960, 22, 0.9), (2860, 12.4, 0.9), (895, 12.0, 0.35), (2395, 48, 1.6))


def nibbled(x, y):
    """How much of its height the grass keeps, 0 to 1. It is short in front of
    a thing too, so that its feet show."""
    left = np.ones_like(x)
    for unit, away, room in SHORT:
        cx, cy = PANEL.spot(unit, away - room * 0.8)
        left = np.minimum(left, 0.12 + 0.88 * smooth(0.6, 1.2, np.hypot((x - cx) / room, (y - cy) / (room * 1.9))))
    return left


def sow(camera, seed=31, count=420_000):
    """Clumps of grass off the road, long beside it and shorter far away;
    before the road it stays under the feet of whoever stands on it."""
    r = np.random.default_rng(seed)
    away = 4.2 + 50 * r.random(count) ** 2.4
    x, y = (v[None] for v in camera.spot(r.uniform(-100, 3700, count), away))  # one row of points
    k = Lie(x, y)
    paint, bare = colours(x, y, k)
    clump = np.clip(k.mid * 0.55 + k.wide * 0.45, 0, 1)
    verge = (k.gap > 0.03) & (k.gap < 0.42) & (k.trod > 0.05)
    keep = r.random((1, count)) < smooth(0.36, 0.62, clump) * (1 - bare) + 0.10 * (bare < 0.5)
    keep |= verge & (r.random((1, count)) < 0.6)
    keep &= bare < 0.6
    tall = 0.095 * (0.6 + 0.9 * clump) * r.uniform(0.7, 1.35, (1, count))
    tall *= np.where(y < road_y(x), smooth(0.0, 0.9, k.gap) * 0.62 + 0.26, 1.0)
    tall *= nibbled(x, y)
    z = heights(x, y, k)
    xy = np.stack([x, y], -1)[keep]
    grass("grass", xy, z[keep], tall[keep], to_linear(paint[keep]), seed + 1)


def pebbles(camera, many=620):
    r = np.random.default_rng(35)
    s = kit.Shape("pebbles").use(kit.painted("pebbles", "#c4ab84", second="#ddc9a0", worn=0.2, vary=0))
    for _ in range(many):
        away = float(r.uniform(NEAR_EDGE - 0.1, FAR_EDGE + 0.1))
        if r.random() < 0.6:  # most lie at the edges, where feet push them
            away = float(r.choice((NEAR_EDGE, FAR_EDGE)) + r.normal(0, 0.28))
        x, y = camera.spot(float(r.uniform(-50, 3650)), away)
        x, y, z = on(x, y)
        q = float(r.uniform(0.007, 0.018) * (1.9 if r.random() < 0.07 else 1))
        s.ball((x, y, z + q * 0.25), q, (1.3, 1, 0.7), 1, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


# What stands where: across the picture, and how far to each side. No tree or
# house of a row covers another (docs/story-trail.md).
STANDING = ((895, 150), (2860, 130), (3205, 170))  # the signpost, the well, the oak


def pine_half(away, size):
    """How far a pine's lowest boughs reach to each side, across the picture."""
    return 0.44 * size * PANEL.focal / away


def plant(p):
    """The pines west and east, the oak by the well, bushes, stones, flowers."""
    r = p.r
    pines = (  # across, away, size
        (45, 13.0, 0.94), (258, 14.4, 1.14), (462, 13.2, 0.84), (655, 15.2, 0.95), (3472, 13.6, 0.98), (3655, 14.8, 1.20),
    )
    for i, (u, away, k) in enumerate(pines):
        p.stand(props.pine, i % 5 + 1, u, away, k, float(r.uniform(-3, 3)), sink=0.02)
    for i, (x, y, k) in enumerate(((-9.6, 14.0, 1.1), (-11.2, 13.1, 1.0), (-12.6, 15.2, 1.25), (-14.6, 13.6, 1.05), (-16.5, 15.5, 1.2), (-12.0, 19.0, 1.3))):
        kit.stand(p.mesh(props.pine, i % 5 + 1), on(x, y), k, i * 1.7, THING)  # the wood goes on past the picture's west edge
    taken = list(STANDING) + [(u, pine_half(away, k)) for u, away, k in pines]
    for i in range(150):  # small woods on the hills, off to both sides
        west = i % 2
        u = float(r.normal(430, 330) if west else r.normal(3180, 330))
        away = float(r.uniform(28, 74))
        k, turn = float(r.uniform(0.95, 1.55)), float(r.uniform(-3, 3))
        half = pine_half(away, k)
        if CAST[0] - 60 < u < CAST[1] + 60 or any(abs(u - v) < half + room for v, room in taken):
            continue
        taken.append((u, half))
        p.stand(props.pine, i % 5 + 1, u, away, k, turn, sink=0.04)
    p.stand(things.oak, 4, 3205, 15.4, 0.8, 0.6)
    for i, (u, away, k) in enumerate(((790, 12.7, 1.0), (965, 13.6, 0.7), (2715, 13.3, 0.9), (3020, 12.9, 0.8), (350, 12.4, 0.9), (1210, 24, 1.5), (1690, 31, 1.6), (2080, 26, 1.5), (2330, 21, 1.3), (1600, 19, 0.8), (2400, 33, 1.7), (1010, 34, 2.0))):
        p.stand(props.bush, i % 3 + 1, u, away, k, float(r.uniform(-3, 3)))
    for i, (u, away, k) in enumerate(((840, 12.15, 0.6), (730, 12.2, 0.4), (1575, 14.2, 0.42), (2060, 15.0, 0.5), (2115, 15.2, 0.3), (2745, 12.5, 0.5), (560, 12.3, 0.6), (3380, 12.3, 0.62), (2960, 5.3, 0.36), (420, 5.3, 0.4))):
        p.stand(props.rock, i % 5 + 1, u, away, k, float(r.uniform(-0.9, 0.9)))
    for i in range(150):  # flowers in drifts
        if i % 9 == 0:
            before = r.random() < 0.45
            cu, ca = float(r.uniform(0, 3600)), float(r.uniform(5.0, 5.6) if before else r.uniform(12.4, 17))
        u, away = cu + float(r.normal(0, 110)), ca + float(r.normal(0, 0.16 if before else 0.5))
        x, y = p.camera.spot(u, away)
        k = Lie([[x]], [[y]])
        if k.gap[0, 0] < 0.16 or k.trod[0, 0] < 0.15:
            continue
        p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.34, 0.5) if before else r.uniform(0.5, 0.75)), float(r.uniform(-0.5, 0.5)), LITTLE)


def build_up(p):
    """The signpost and the well by the road, walls and a gate, the farms."""
    p.stand(props.signpost, 1, 895, 12.05, 0.94, 0.05)
    p.stand(things.well, 1, 2860, 12.8, 0.68, -0.12)
    line = lambda pts: [p.at(u, a) for u, a in pts]
    steps = lambda u0, u1, a0, a1, n: [(u0 + (u1 - u0) * i / n, a0 + (a1 - a0) * i / n + 0.10 * math.sin(i * 0.9)) for i in range(n + 1)]
    walls = {
        "wall-east-1": (steps(3000, 3115, 14.1, 13.9, 2), 0.40), "wall-east-2": (steps(3295, 3800, 13.9, 14.6, 7), 0.40),
        "wall-west": (steps(-150, 640, 15.8, 17.0, 11), 0.40),
        "wall-hill-1": (steps(1090, 1600, 38, 32, 18), 0.40), "wall-hill-2": (steps(1960, 2165, 31, 34, 9), 0.40),
    }
    for i, (name, (pts, tall)) in enumerate(walls.items()):
        far = "hill" in name
        kit.stand(things.wall(name, line(pts), tall, size=0.20 if far else 0.15, seed=i), (0, 0, 0), index=THING)
    a, b = p.at(3115, 13.9), p.at(3295, 13.9)
    gate = things.field_gate(math.hypot(b[0] - a[0], b[1] - a[1]) - 0.04)
    kit.stand(gate, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), 1.0, math.atan2(b[1] - a[1], b[0] - a[0]), THING)
    for i, (u, away, k, mirror) in enumerate(((1350, 18.5, 0.95, True), (1215, 20.0, 1.0, False), (2085, 19.0, 0.95, True), (1470, 23.0, 1.0, False), (1960, 22, 1.0, False))):
        p.stand(things.sheep, 2, u, away, k, float(p.r.uniform(-0.35, 0.35)), mirror=mirror) if i % 2 else p.stand(grazing_sheep, 1, u, away, k, float(p.r.uniform(-0.35, 0.35)), mirror=mirror)
    p.stand(things.windmill, 1, 2400, 50, 2.0, 0.25)
    for i, (u, away, k) in enumerate(((2255, 42, 1.35), (2540, 38, 1.35))):
        p.stand(things.farmhouse, i, u, away, k, (-0.35, 0.2)[i])


def grazing_sheep(seed):
    return things.sheep(seed, grazing=True)


def build(camera, look_only=False):
    lay_ground(camera, (3.6, END))
    sow(camera, count=120_000 if look_only else 420_000)
    pebbles(PANEL)
    p = Place(PANEL)
    build_up(p)
    plant(p)
    model.sun()
    model.sky()
    return camera
