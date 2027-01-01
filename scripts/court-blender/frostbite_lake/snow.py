"""Snow that lies on a thing: thick and round-edged on what faces up, a little
past its rim, with icicles where it drips. And a heap of it on the ground."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy import ndimage as nd

import world_noise as wn
from game_view import UP, place

from . import skins

F = np.float32
# How softly the rim of lying snow runs (units), and the least patch
# beside the largest on the same thing.
SMOOTH, SCRAP = 0.022, 0.25


def solid(objects):
    """What the snow falls on, in the scene's own units."""
    points, faces = [], []
    for o in objects:
        first = len(points)
        points += [o.matrix_basis @ v.co for v in o.data.vertices]
        faces += [tuple(first + i for i in p.vertices) for p in o.data.polygons]
    return points, BVHTree.FromPolygons(points, faces)


def fallen(tree, x, y):
    """How high it is at each point, and how level."""
    high, flat = np.full(x.shape, np.nan, F), np.zeros(x.shape, F)
    for i in np.ndindex(x.shape):
        at, normal, *_ = tree.ray_cast(Vector((x[i], y[i], 50.0)), Vector((0, 0, -1)))
        if at is not None:
            high[i], flat[i] = at.z, abs(normal.z)
    return high, flat


def _whole(lies):
    """Without its scraps and pinholes: no patch of snow, nor gap in it,
    smaller than SCRAP of its largest patch."""
    patch, many = nd.label(lies)
    if not many:
        return lies
    least = SCRAP * nd.sum(lies, patch, range(1, many + 1)).max()
    for lot in (lies, ~lies):
        patch, many = nd.label(lot)
        small = np.flatnonzero(nd.sum(lot, patch, range(many + 1)) < least)
        lies = lies ^ np.isin(patch, small[small > 0])
    return lies


def cap(name, objects, thick, fine=0.010, level=0.52, from_up=0.0, seed=1, drip=0):
    """Snow on these things. `thick`: how deep (units); `level`: how flat a
    face it stays on; `from_up`: none below this height (drawn px); `drip`:
    how many icicles hang from its front rim. Its mesh, and theirs."""
    points, tree = solid(objects)
    p = np.array([tuple(v) for v in points])
    x, y = np.meshgrid(np.arange(p[:, 0].min() - 2 * fine, p[:, 0].max() + 2 * fine, fine), np.arange(p[:, 1].min() - 2 * fine, p[:, 1].max() + 2 * fine, fine))
    high, flat = fallen(tree, x, y)
    there = np.isfinite(high)
    near = nd.distance_transform_edt(~there, return_distances=False, return_indices=True)
    high = high[tuple(near)]
    soft = lambda v, points_: nd.gaussian_filter(v.astype(F), points_)
    ragged = 0.34 * (wn.at((x / 0.11 + seed * 9).astype(F), (y / 0.11).astype(F), 1.0, 790 + seed % 7, 3) - 0.5)
    # Where it lies is a soft field, so its rim is a smooth line on the thing.
    lies = soft(there & (flat > level) & (high > from_up / UP), SMOOTH / fine) + ragged * there
    lies = np.where(_whole(lies > 0.5), np.maximum(lies, 0.51), np.minimum(lies, 0.49))
    if lies.max() < 0.55:
        return []
    inside = nd.distance_transform_edt(lies > 0.5) * fine
    round_ = np.sqrt(np.clip(1 - (1 - np.minimum((inside + fine * 0.8) / (thick * 2.6), 1)) ** 2, 0, 1))
    lump = 0.74 + 0.52 * wn.at((x / 0.17 + seed * 9).astype(F), (y / 0.17).astype(F), 1.0, 791 + seed % 7, 3)
    over = np.maximum(high, soft(high, 2.5))  # it bridges the small steps
    z = np.where(lies > 0.5, high + (over - high) * np.minimum(inside / 0.05, 1) + thick * lump * round_, high - 0.05 * (0.5 - lies) - 0.004)
    i = np.arange(x.size).reshape(x.shape)
    keep = nd.binary_dilation(lies > 0.5, iterations=2) & there
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1)[keep[:-1, :-1] & keep[:-1, 1:] & keep[1:, 1:] & keep[1:, :-1]]
    used, faces = np.unique(faces, return_inverse=True)
    made = [kit.raw_mesh(name, np.stack([x, y, z], -1).reshape(-1, 3)[used], faces.reshape(-1, 4), skins.snow())]
    if drip:
        made.append(icicles(f"{name}-ice", _rim(lies > 0.5, x, y, z, drip, seed), seed))
    return made


def _rim(there, x, y, z, many, seed):
    """Places along the near rim where water ran and froze: in twos and threes."""
    r, spots = np.random.default_rng(seed + 400), []
    columns = np.flatnonzero(there.any(0))
    for _ in range(many):
        at = int(r.choice(columns[len(columns) // 8 : -len(columns) // 8 or None]))
        for k in range(int(r.integers(1, 4))):
            c = at + k * 3
            if c < there.shape[1] and there[:, c].any():
                j = int(np.argmax(there[:, c]))
                spots.append((x[j, c], y[j, c] - 0.002, z[j, c] - 0.034, r.uniform(3.0, 7.5) * (1 - 0.25 * k)))
    return spots


def icicles(name, spots, seed=1, stout=1.0):
    """Hanging from (x, y, z in units, how long in drawn px)."""
    s, r = kit.Shape(name, seed), np.random.default_rng(seed)
    s.use(skins.skin("#d9eef6", "#a5d6ea", rough=0.25, worn=0, mottle=0.04, crease=0.2, glow=0.12))
    for a, b, c, long in spots:
        wide, down = r.uniform(0.008, 0.013) * stout, long / UP
        s.tube([(float(a), float(b), float(c) + 0.012), (float(a), float(b), float(c) - down * 0.5), (float(a), float(b), float(c) - down)], [wide, wide * 0.6, 0.001], 6)
    return s.mesh()


def heap(name, x0, x1, y0, y1, up, seed=1, power=0.42, points=120):
    """A low drift over a rectangle of ground (px), its edge running a little
    in and out just inside the rectangle's own."""
    t, u = np.meshgrid(np.linspace(0, math.tau, points, endpoint=False), np.linspace(0, 1, 16) ** 0.6)
    curve = lambda v: np.sign(v) * np.abs(v) ** power
    # Heaped in soft lobes, as snow slides off what stands in it.
    wave = np.abs(np.sin(t * 4.5 + seed)) * 0.6 + np.abs(np.sin(t * 7.5 + seed * 1.7)) * 0.4
    reach = 1 - 0.085 * (1 - wave)
    x, y = (x0 + x1) / 2 + (x1 - x0) / 2 * curve(np.cos(t)) * reach * u, (y0 + y1) / 2 + (y1 - y0) / 2 * curve(np.sin(t)) * reach * u
    lump = 0.65 + 0.7 * wn.at((x / 21 + seed * 5).astype(F), (y / 13).astype(F), 1.0, 797, 3)
    z = up * lump * np.sqrt(np.clip(1 - u**3.2, 0, 1)) - 0.6 * (u > 0.995)
    i = np.arange(x.size).reshape(x.shape)
    j = np.roll(i, -1, 1)
    faces = np.stack([i[:-1], i[1:], j[1:], j[:-1]], -1).reshape(-1, 4)
    return kit.raw_mesh(name, np.stack(place(x, y, z), -1).reshape(-1, 3), faces, skins.snow())
