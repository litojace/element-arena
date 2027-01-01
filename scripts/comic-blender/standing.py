"""What every place of the comic is put together from: ground laid as fine as
the picture is, grass and grit sown on it, things stood by where they show.

A `ground` is a module or object with `Lie(x, y)` (its noise at those points),
`heights(x, y, lie)`, `colours(x, y, lie)` -> (colour, how bare of grass) and
`grass(x, y, lie)` -> (how likely a clump stands, where a verge grows thick,
how much of its height it keeps).
"""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, LITTLE, THING
from noise import smooth, to_linear
from terrain import grass
from vale import props

F = np.float32
COLUMNS, ROWS = 2300, 1100
# The cast's feet are 13 to 17 % up the panel. Whoever's foot is lower in the
# picture is nearer, and figures are drawn over the backdrop: so whatever is
# tall enough to be covered by one stands at least this far away.
BEHIND_CAST = 9.6


class Place:
    """Stands things by where they show: so many units across, so far away."""

    def __init__(self, camera, ground):
        self.camera, self.ground, self.r, self.meshes = camera, ground, np.random.default_rng(12), {}

    def on(self, x, y):
        return float(x), float(y), float(self.ground.heights([[x]], [[y]])[0, 0])

    def at(self, unit, away):
        return self.on(*self.camera.spot(unit, away))

    def mesh(self, make, seed):
        key = make.__name__, seed
        if key not in self.meshes:
            self.meshes[key] = make(seed)
        return self.meshes[key]

    def stand(self, make, seed, unit, away, size=1.0, turn=0.0, index=THING, mirror=False, sink=0.0):
        x, y, z = self.at(unit, away)
        return kit.stand(self.mesh(make, seed), (x, y, z - sink), size, turn, index, mirror)


def under_the_cast(unit, away):
    """Whether a low thing here (flowers) would lie in front of somebody's
    feet, yet be drawn behind them. Nearer than that, it is all below them."""
    return 640 < unit < 2960 and 5.6 < away < 8.0


def pine_half(camera, away, size):
    """How far a pine's lowest boughs reach to each side, across the picture."""
    return 0.44 * size * camera.focal / away


def small_woods(p, taken, keep_clear, many=150, sides=((3180, 330), (430, 330))):
    """Pines on the hills, off to both sides. No tree of a row covers another
    or what stands at `taken` (across, room to each side); none grows behind
    the cast (`keep_clear`, from and to)."""
    r, taken = p.r, list(taken)
    for i in range(many):
        u = float(r.normal(*sides[i % 2]))
        away = float(r.uniform(28, 74))
        k, turn = float(r.uniform(0.95, 1.55)), float(r.uniform(-3, 3))
        half = pine_half(p.camera, away, k)
        if keep_clear[0] - 60 < u < keep_clear[1] + 60 or any(abs(u - v) < half + room for v, room in taken):
            continue
        taken.append((u, half))
        p.stand(props.pine, i % 5 + 1, u, away, k, turn, sink=0.04)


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


def faces_of(shape):
    """The faces of a sheet of points, row by row."""
    i = np.arange(shape[0] * shape[1]).reshape(shape)
    return np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)


def lay_ground(camera, reach, ground):
    """The ground as a sheet cut as fine as the picture is: rows by how low
    they show, columns across, past both sides so that what stands there still
    throws its shade in."""
    low, far = reach
    near = np.geomspace(low, 30, ROWS * 2 // 3)
    away = np.concatenate([near, np.geomspace(30, far, ROWS - len(near) + 1)[1:]]) if far > 30 else np.geomspace(low, far, ROWS)
    units = np.linspace(-500, 4100, COLUMNS)
    side = (units[None] - 1800) / camera.focal * away[:, None]
    c, s = math.cos(camera.turn), math.sin(camera.turn)
    x, y = camera.x + side * c - away[:, None] * s, camera.y + side * s + away[:, None] * c
    lie = ground.Lie(x, y)
    z = ground.heights(x, y, lie)
    col, _ = ground.colours(x, y, lie)
    me = kit.raw_mesh("ground", np.stack([x, y, z], -1).reshape(-1, 3), faces_of(x.shape), earth(), to_linear(col).reshape(-1, 3))
    kit.stand(me, (0, 0, 0), index=GROUND)


def nibbled(x, y, short, camera):
    """How much of its height the grass keeps, 0 to 1, round what stands at
    `short` (across, away, how far round). It is short in front of a thing
    too, so that its feet show."""
    left = np.ones_like(x)
    for unit, away, room in short:
        cx, cy = camera.spot(unit, away - room * 0.8)
        left = np.minimum(left, 0.12 + 0.88 * smooth(0.6, 1.2, np.hypot((x - cx) / room, (y - cy) / (room * 1.9))))
    return left


def sow(camera, ground, short=(), seed=31, count=420_000, placed=None, near=4.2, reach=54.2):
    """Clumps of grass where the ground lets them stand. `placed` is the
    camera `short` is measured in, when this one is another; it
    grows from `near` to `reach` away."""
    r = np.random.default_rng(seed)
    away = near + (reach - near) * r.random(count) ** 2.4
    x, y = (v[None] for v in camera.spot(r.uniform(-100, 3700, count), away))  # one row of points
    k = ground.Lie(x, y)
    paint, bare = ground.colours(x, y, k)
    clump = np.clip(k.mid * 0.55 + k.wide * 0.45, 0, 1)
    verge, left = ground.grass(x, y, k)
    keep = r.random((1, count)) < smooth(0.36, 0.62, clump) * (1 - bare) + 0.10 * (bare < 0.5)
    keep |= verge & (r.random((1, count)) < 0.6)
    keep &= bare < 0.6
    tall = 0.095 * (0.6 + 0.9 * clump) * r.uniform(0.7, 1.35, (1, count))
    tall *= left
    tall *= nibbled(x, y, short, placed or camera)
    z = ground.heights(x, y, k)
    xy = np.stack([x, y], -1)[keep]
    grass("grass", xy, z[keep], tall[keep], to_linear(paint[keep]), seed + 1)


def pebbles(p, spots, seed=35, colour="#c4ab84", light="#ddc9a0", size=1.0):
    """Grit at `spots` (across, away): most of it small, a few stones."""
    r = np.random.default_rng(seed)
    s = kit.Shape("pebbles").use(kit.painted("pebbles", colour, second=light, worn=0.2, vary=0))
    for unit, away in spots:
        x, y, z = p.at(float(unit), float(away))
        q = float(size * r.uniform(0.007, 0.018) * (1.9 if r.random() < 0.07 else 1))
        s.ball((x, y, z + q * 0.25), q, (1.3, 1, 0.7), 1, 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
