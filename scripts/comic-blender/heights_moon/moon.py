"""What Astrabun sees in the telescope (heights-eyepiece): the moon close, its
pale dust and craters; on it, very small, a mochi mallet left leaning on a
rock, and a round hollow where somebody sat a long time. Numbers from
scenery/paint/heights-eyepiece.ts."""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import GROUND, THING
from kit import Shape, hue
from mathutils import Matrix, Vector
from standing import earth
from things import gold

import world_noise as wn

LIMB = (1640, 1770, 1370)  # the moon's middle and its half width in the picture
VIEW = (1800, 450, 436)    # the round field of view
K = 1 / 300                # the world's size of one of the picture's units there
ROCK, SEAT = (1880, 566), (1728, 592)
CRATERS = ((1500, 470, 62), (2040, 520, 62), (1906, 452, 30), (1580, 690, 128), (2090, 660, 96), (1900, 800, 150), (1640, 446, 28), (1790, 708, 26), (1468, 586, 36))
R = LIMB[2] * K


def middle(camera):
    away = camera.focal * K
    return np.array([(LIMB[0] - 1800) * K, away, camera.eye + (camera.horizon - LIMB[1]) * K])


def turned(unit, row):
    """The two angles of a place seen on the moon: round to the right, and
    down toward us from its rim."""
    x, z = (unit - LIMB[0]) / LIMB[2], (LIMB[1] - row) / LIMB[2]
    y = math.sqrt(max(0.0, 1 - x * x - z * z))
    return math.asin(x), math.atan2(y, z)


def out(a, b):
    """Straight up from the ground there."""
    return np.array([np.sin(a), -np.cos(a) * np.sin(b), np.cos(a) * np.cos(b)])


def bowl(d, deep, rim):
    """A crater's height, d from its middle in its own half widths."""
    return np.where(d < 1, -deep + (deep + rim) * d ** 2.6, rim * np.exp(-((d - 1) / 0.28)))


def height(a, b):
    """The ground's height at angles a, b, in half widths of the moon."""
    z = 0.0020 * (wn.at(a * 40, b * 40, 1.6, 611, 4) - 0.5) + 0.0004 * (wn.at(a * 40, b * 40, 0.22, 613, 3) - 0.5)
    for unit, row, wide in CRATERS:
        ca, cb = turned(unit, row)
        r = wide / LIMB[2]
        d = np.hypot((a - ca) * math.cos(ca), b - cb) / r
        z = z + bowl(d * (1 + 0.06 * (wn.at(a * 40, b * 40, 1.1, 617, 2) - 0.5)), 0.17 * r, 0.05 * r)
    ca, cb = turned(*SEAT)
    for da, db, r, deep in ((0, 0, 0.034, 0.36), (-0.012, 0.047, 0.0085, 0.42), (0.014, 0.047, 0.0085, 0.42)):
        z = z + bowl(np.hypot(a - ca - da, b - cb - db) / r, deep * r, 0.10 * r)
    rng = np.random.default_rng(5)  # pits everywhere, the small ones many
    for _ in range(70):
        ca, cb, r = rng.uniform(-0.24, 0.46), rng.uniform(0.02, 0.95), 0.0035 * rng.uniform(1, 2.2) ** 2
        if min(math.hypot(ca - turned(*p)[0], cb - turned(*p)[1]) for p in (SEAT, ROCK)) < 0.085:
            continue  # nothing beside where somebody sat
        near = np.hypot(a - ca, b - cb) / r
        z = z + np.where(near < 4, bowl(np.minimum(near, 4), 0.22 * r, 0.06 * r), 0)
    return z


def ground(camera):
    a, b = np.meshgrid(np.linspace(-0.26, 0.48, 1500), np.linspace(-0.05, 0.98, 1500))
    p = middle(camera)[:, None, None] + out(a, b) * R * (1 + height(a, b))
    i = np.arange(a.size).reshape(a.shape)
    faces = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    seas = np.clip((wn.at(a * 40, b * 40, 5.0, 619, 3) - 0.46) * 3.2, 0, 1)[..., None]
    col = np.array([0.98, 0.93, 0.84]) * (1 - seas) + np.array([0.76, 0.67, 0.74]) * seas
    me = kit.raw_mesh("moon", np.moveaxis(p, 0, -1).reshape(-1, 3), faces, earth(), col.astype(np.float32).reshape(-1, 3))
    me.shade_smooth()
    kit.stand(me, (0, 0, 0), index=GROUND)


def set_down(camera, mesh, unit, row, size=1.0):
    """A thing (1 = one of the picture's units) on the moon there, upright as
    things are there."""
    a, b = turned(unit, row)
    up = Vector(out(a, b))
    x = Vector((math.cos(a), 0, 0)) - up * (up.x * math.cos(a))
    x.normalize()
    turn = Matrix((x, up.cross(x), up)).transposed().to_4x4()
    spot = Vector(middle(camera) + np.array(up) * R * (1 + float(height(np.array(a), np.array(b)))))
    o = kit.stand(mesh, (0, 0, 0), index=THING)
    o.matrix_world = Matrix.Translation(spot) @ turn @ Matrix.Scale(size * K, 4)


def rock():
    s = Shape("moon-rock", 21).use(hue("#c4b4c8", second="#ece0dc", mottle=0.25, grain=6, bump=0.6, worn=0.5, vary=0))
    ring = [(math.cos(i * math.tau / 9 + 0.2), math.sin(i * math.tau / 9 + 0.2)) for i in range(9)]
    push = [s.rnd.uniform(0.86, 1.10) for _ in range(27)]
    rows = [[(w * x * push[9 * j + i % 9] + lean, w * 0.8 * y * push[9 * j + i % 9], z) for i, (x, y) in enumerate(ring + ring[:1])] for j, (w, z, lean) in enumerate(((56, -10, 0), (50, 44, 4), (30, 78, 8)))]
    s.sheet(rows, smooth=False)
    s.add([(p[0], p[1], p[2]) for p in rows[-1][:9]] + [(9, 0, 86)], [(i, (i + 1) % 9, 9) for i in range(9)], False)
    return s.mesh()


def mallet():
    """Its head in the dust, its handle back against the rock's shoulder."""
    s = Shape("moon-mallet", 22)
    s.move((-62, -26, 17), (0, 0.62, 0))
    s.use(hue("#dcb084", second="#c99a70", mottle=0.15, worn=0.3, vary=0)).tube([(0, 0, 0), (0, 0, 122)], [6.2, 5.2], 14)
    s.use(hue("#c89058", second="#e6bd84", wood="x", mottle=0.15, bump=0.3, worn=0.4, vary=0)).tube([(-36, 0, 0), (-34, 0, 0), (34, 0, 0), (36, 0, 0)], [18, 21, 21, 18], 28)
    s.use(gold())
    for x in (-25, 25):
        s.tube([(x - 3, 0, 0), (x + 3, 0, 0)], 22.4, 28)
    s.move()
    return s.mesh()


def tube(camera):
    """The dark of the telescope round it, brass where it ends."""
    away = 30.0
    k = away / camera.focal
    x, z = 0.0, camera.eye + (camera.horizon - VIEW[1]) * k
    turns = np.linspace(0, math.tau, 181)
    ring = lambda r, y=away: [(x + r * k * math.cos(a), y, z + r * k * math.sin(a)) for a in turns]
    s = Shape("tube", 23).use(hue("#010103", rough=1, worn=0, vary=0, mottle=0)).sheet([ring(VIEW[2] + 4), ring(4200)], smooth=False)
    s.sheet([ring(VIEW[2] + 4), ring(VIEW[2] + 4, away - 0.4)], smooth=False)
    o = kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
    o.visible_shadow = False
    s = Shape("tube-ring", 24).use(gold()).tube(ring(VIEW[2] + 6, away - 0.02), 7 * k, 14)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)


def build(camera, look_only=False):
    ground(camera)
    set_down(camera, rock(), *ROCK)
    set_down(camera, mallet(), *ROCK)
    r = np.random.default_rng(617)
    stones = Shape("pebble", 25).use(hue("#b9abb6", second="#e0d5d2", worn=0.3, vary=0)).ball((0, 0, 0.35), 1.0, (1, 0.9, 0.7), 2, 0.2).mesh()
    for _ in range(60):
        unit, row, size = VIEW[0] + r.uniform(-410, 410), 450 + 430 * r.random() ** 0.8, r.uniform(2, 6)
        if abs(unit - 1800) > 170 or abs(row - 570) > 70:
            set_down(camera, stones, unit, row, size)
    tube(camera)
    model.sun(way=(0.80, 0.34, -0.50), energy=4.0, colour="#fff2dc", angle=0.03)
    model.sky("#9488d0", 0.62)
    return camera
