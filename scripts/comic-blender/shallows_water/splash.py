"""The splash where the lip comes down (thrown.py): one sheet thrown up and
ahead, one back against the wave, torn into fingers, and the drops off them."""
import bpy
import numpy as np
from scipy import ndimage as nd
from skimage import measure

import trailkit  # noqa: F401
from noise import rgb, smooth

from . import breaker, water
from .foam import BODY, THIN, WHITE
from .thrown import Thrown, wandering

F = np.float32
CELL = 0.021  # how fine the water's body is measured, in champions
WIDE = 1.5  # the part of the crest that throws it, to each side
STREAK = 0.034  # each parcel is drawn out along the way it goes in so many seconds


def blend(a, b, t):
    """One colour into another, point by point (n,)."""
    return a + (b - a) * np.asarray(t, F)[:, None]


def sheet(r, many, lean, fast, late=0.0, wide=WIDE, big=1.0):
    """Parcels of one sheet: `lean`, from and to, is how far it is thrown
    ahead for what it is thrown up; `fast`, its slowest and fastest."""
    u = r.uniform(-1, 1, many)
    fine = wandering(r, u, 31, 0.0, 1.0) ** 1.5
    broad = wandering(r, u, 8, 0.5, 1.0)
    share = r.random(many) ** 0.8  # of its finger's height
    most = (1 - 0.42 * np.abs(u) ** 1.6) * broad * (0.52 + 0.48 * fine)
    up = fast[0] + (fast[1] - fast[0]) * share * most
    ahead = up * (lean[0] + (lean[1] - lean[0]) * wandering(r, u, 13, 0, 1)) + r.normal(0, 0.16, many)
    side = u * 2.3 + wandering(r, u, 31, -0.5, 0.5) + r.normal(0, 0.10, many)
    born = late + 0.09 * np.abs(u) + 0.20 * r.random(many) ** 1.3 * (1.15 - share)
    at = np.stack([u * wide, r.normal(0, 0.05, many), np.zeros(many)], -1)
    size = (0.060 - 0.034 * share) * r.uniform(0.7, 1.3, many) * big
    tone = np.clip(wandering(r, u, 90, -0.1, 1.15) + r.normal(0, 0.12, many), 0, 1)
    return Thrown(born, at, np.stack([side, ahead, up], -1), size, tone)


def parcels():
    r = np.random.default_rng(71)
    return (sheet(r, 9500, (0.06, 0.38), (0.8, 11.4))
            + sheet(r, 7000, (-0.34, 0.06), (0.8, 10.6), late=0.05)
            + sheet(r, 4500, (0.6, 1.7), (0.6, 4.6), wide=1.75))


def loose():
    """Single drops, smaller and faster than the sheets."""
    r = np.random.default_rng(72)
    some = sheet(r, 420, (-0.42, 0.7), (4.0, 12.6))
    some.size = 0.011 + 0.030 * r.random(len(some.born)) ** 2.4
    some.born = some.born * 0.8
    return some


def torn_off(high, place):
    """Drops torn off the lip as it throws itself over, in the world's own
    places: they fall ahead of it, and some are left behind over its back."""
    r = np.random.default_rng(73)
    many, some = 46, []
    for born in np.arange(-0.62, -0.02, 0.06):
        s = r.uniform(-1.9, 1.9, many)
        here, soon = (breaker.lip(born + d, s, high, place) for d in (0, 0.03))
        speed = (soon - here) / 0.03 * r.uniform(0.35, 0.95, (many, 1)) + r.normal(0, 0.55, (many, 3)) + (0, 0, 0.9)
        keep = here[:, 2] > 0.45 * high
        some.append(Thrown(np.full(many, born), here, speed, 0.010 + 0.026 * r.random(many) ** 2.2, r.random(many)))
        some[-1] = Thrown(*(a[keep] for a in vars(some[-1]).values()))
    return sum(some[1:], some[0])


def body(at, speed, size, tone):
    """How much water there is round each point of a grid, and how white:
    every parcel a soft ball, drawn out along its way."""
    steps = np.linspace(-1, 1, 9)
    points = (at[:, None] + speed[:, None] * STREAK / 2 * steps[None, :, None]).reshape(-1, 3)
    size, tone = np.repeat(size, len(steps)), np.repeat(tone, len(steps))
    low = points.min(0) - 0.25
    shape = np.ceil((points.max(0) + 0.25 - low) / CELL).astype(int)
    whole, white = np.zeros(shape, F), np.zeros(shape, F)
    for small, big in ((0, .03), (.03, .042), (.042, .055), (.055, .2)):
        some = (size >= small) & (size < big)
        if not some.any():
            continue
        cells = tuple(((points[some] - low) / CELL).astype(int).T)
        sigma = size[some].mean() / CELL * 0.72
        for into, each in ((whole, 1.0), (white, tone[some])):
            grid = np.zeros(shape, F)
            np.add.at(grid, cells, each)
            into += nd.gaussian_filter(grid, sigma, truncate=3) * sigma ** 3 * 15.7 / len(steps)
    return whole, white, low


def sheets(thrown, t, place, ground=-np.inf):
    """The water thrown up as one body, torn where it runs thin. `ground`: how
    high the ground is that it stands on, if none of it may sink in."""
    at, speed, size, tone = thrown.when(t)
    if len(at) < 30:
        return
    whole, white, low = body(at, speed, size, tone)
    level = 0.42
    if whole.max() < level * 1.1:
        return
    p, faces, _, _ = measure.marching_cubes(whole, level, allow_degenerate=False)
    read = lambda grid, soft: nd.map_coordinates(nd.gaussian_filter(grid, soft), p.T, order=1)
    thick = read(whole, 1.5)
    white = read(white, 1.5) / np.maximum(thick, 1e-3)
    p = p * CELL + low
    p[:, 2] = np.maximum(p[:, 2], ground)
    x, y = place(p[:, 0], p[:, 1])
    thin = blend(rgb(BODY), rgb(THIN), smooth(0.0, 1.2, p[:, 2]))
    col = blend(thin, rgb(WHITE), np.clip(0.30 + smooth(0.22, 0.60, white) * 0.75, 0, 1))
    water.stand("splash", np.stack([x, y, p[:, 2]], -1), faces[:, ::-1], col, through=0.2, glow=0.16)


def ball():
    """A round drop's points and faces."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1)
    o = bpy.context.object
    unit = np.array([v.co[:] for v in o.data.vertices], F)
    faces = np.array([f.vertices[:] for f in o.data.polygons])
    bpy.data.objects.remove(o)
    return unit, faces


def drops(name, middle, way, size):
    """Drops in the world, each drawn out along its way, its tail thin."""
    if not len(middle):
        return
    unit, faces = ball()
    fast = np.linalg.norm(way, axis=1, keepdims=True)
    way = way / np.maximum(fast, 1e-6)
    side = np.cross(way, [0.0, 1.0, 0.05])
    side /= np.maximum(np.linalg.norm(side, axis=1, keepdims=True), 1e-6)
    third = np.cross(way, side)
    behind = unit[:, 2] < 0
    thin = 1 - 0.75 * np.where(behind, -unit[:, 2], 0) ** 1.2
    long_ = np.where(behind[None], 1.4 + np.clip(fast * 0.22, 0, 2.0), 1.0)
    p = middle[:, None] + size[:, None, None] * (
        side[:, None] * (unit[:, 0] * thin)[None, :, None] + third[:, None] * (unit[:, 1] * thin)[None, :, None] + way[:, None] * (unit[None, :, 2] * long_)[..., None])
    col = blend(rgb(THIN), rgb(WHITE), smooth(-0.9, 0.2, unit[:, 2]))
    every = (faces[None] + len(unit) * np.arange(len(middle))[:, None, None]).reshape(-1, 3)
    water.stand(name, p.reshape(-1, 3), every, np.tile(col, (len(middle), 1)), rough=0.3, glow=0.2)


def build(t, high, place):
    at, speed, size, _ = torn_off(high, place).when(t)
    drops("torn", at, speed, size)
    if t <= 0:
        return
    sheets(parcels(), t, place)
    flying(loose(), t, place)


def flying(thrown, t, place):
    """Single drops, each along its own way."""
    at, speed, size, _ = thrown.when(t)
    there, here = (np.stack(place(*(speed * k)[:, :2].T), -1) for k in (1, 0))
    drops("drops", np.column_stack([*place(at[:, 0], at[:, 1]), at[:, 2]]), np.column_stack([there - here, speed[:, 2]]), size)
