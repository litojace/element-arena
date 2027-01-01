"""What grows on and before a house: ivy up a corner, flowers in its window
boxes and along its foot."""
import plazakit  # noqa: F401
import kit
import numpy as np
from plants.foliage import Leaf, mesh, sprays
from plants.grove import flowers
from plants.species import Tree

from .. import palette as P
from ..bush import CHEER, THICK

IVY = Leaf((0.030, 0.050), 7, 0.075, lean=0.9, slim=0.80, droop=0.5, flat=0.10)


def ivy(x, foot, top, wide, seed):
    """Up a wall's corner at `x`: thick at the foot, thin and ragged on top."""
    r = np.random.default_rng(seed)
    n = 150
    t = r.random(n) ** 1.35
    way = 0.05 * np.sin(t * 7 + seed)
    tips = np.stack([x + way + r.normal(0, 1, n) * wide * (1 - 0.72 * t), np.full(n, -0.035) - r.uniform(0, 0.03, n) * (1 - t), foot + t * (top - foot)], -1)
    outs = np.tile([0.0, -0.9, 0.42], (n, 1)) + r.normal(0, 0.12, (n, 3))
    outs /= np.linalg.norm(outs, axis=1, keepdims=True)
    ways = np.stack([r.normal(0, 0.8, n), np.full(n, -0.2), r.uniform(-0.6, 0.8, n)], -1)
    return mesh("ivy", *sprays(r, tips, ways, outs, np.clip(r.normal(0.5, 0.16, n), 0, 1), IVY), P.GREENS["deep"])


def posy(at, size, colors, seed, many=9, bloom=0.20):
    """A low clump in flower, its foot at `at`, `size` = wide, deep, high."""
    shrub = Tree(THICK, seed, P.GREENS["green"])
    x = np.array([v.co[0] for v in shrub.leaves.vertices])
    z = np.array([v.co[2] for v in shrub.leaves.vertices]).max()
    scale = size[0] / (x.max() - x.min()), size[1], size[2] / z
    blooms = flowers("posy", shrub, colors, many, bloom, seed, CHEER, squash=scale[0] / scale[2])
    return [(m, at, scale) for m in (shrub.wood[0], shrub.leaves, blooms)]
