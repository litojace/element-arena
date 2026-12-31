"""The Plaza's trees, each kind with a habit of its own. Every seed is another
tree: where its limbs go, how it leans, which gaps it has. One unit tall."""
import math
from collections.abc import Callable
from dataclasses import dataclass

import plazakit  # noqa: F401
import kit
import numpy as np

from . import foliage
from .foliage import Leaf
from .skeleton import Skeleton, solid


@dataclass(frozen=True)
class Habit:
    """`crown(r)` gives the parts of its crown: rows of middle (x, y, z) and
    half sizes. `fork` is how high the trunk parts, `lean` how far it leans,
    `twigs` how many ends to a square unit of a part's surface, `down` how far
    down a part's sides they grow, `sag` how its twigs arch (up is +)."""

    crown: Callable
    leaf: Leaf
    trunk: float
    fork: float = 0.27
    lean: float = 0.05
    twigs: int = 330
    down: float = -0.35
    sag: float = 0.12
    bark: tuple = ("#8d6a4d", "#5a4231")
    roots: int = 5
    hand: int = 0          # which side it leans to: 0, its seed says
    limb: float = 0.44     # how thick a limb is where it leaves the trunk, to the trunk
    light: tuple = (0.50, 0.26, 0.0)   # its leaves' tone, how much lighter each part's top is, and the crown's own top


def ring(r, many, out, high, size, flat):
    """Parts of a crown round its trunk, none like the next: how far `out`,
    how `high`, how big and how `flat`."""
    turn, parts = r.uniform(0, math.tau), []
    for i in range(many):
        a, d, k = turn + i * math.tau / many + r.uniform(-0.28, 0.28), r.uniform(*out), r.uniform(*size)
        parts.append((d * math.cos(a), d * 0.85 * math.sin(a), r.uniform(*high), k, k * 0.95, k * flat * r.uniform(0.9, 1.1)))
    return parts


def oak_crown(r):
    """Broad: a few big parts of uneven size round a bay or two, one on top."""
    parts = [(r.uniform(-0.08, 0.08), 0, r.uniform(0.80, 0.84), r.uniform(0.18, 0.22), 0.18, 0.14)]
    return parts + ring(r, 6, (0.26, 0.36), (0.42, 0.58), (0.14, 0.20), 0.72) + ring(r, 4, (0.14, 0.24), (0.62, 0.72), (0.15, 0.20), 0.72)


def birch_crown(r):
    """Slim: small parts climbing round a trunk that goes on to the top."""
    parts, n = [], 8
    for i in range(n):
        u = i / (n - 1)
        a, d = i * 2.4 + r.uniform(-0.4, 0.4), 0.125 * (1 - 0.8 * u) + 0.02
        k = (0.125 - 0.045 * u) * r.uniform(0.85, 1.15)
        parts.append((d * math.cos(a), d * math.sin(a), 0.36 + 0.55 * u, k, k, k * 0.95))
    return parts


def cherry_crown(r):
    """Airy: flat clouds on wide low limbs, with sky between them."""
    parts = [(r.uniform(-0.08, 0.08), 0.02, 0.86, 0.20, 0.18, 0.10)]
    return parts + ring(r, 7, (0.32, 0.46), (0.44, 0.62), (0.13, 0.20), 0.58) + ring(r, 4, (0.14, 0.26), (0.66, 0.78), (0.14, 0.19), 0.58)


def fruit_crown(r):
    """Small and open: a low cup of limbs, a part at the end of each."""
    parts = [(r.uniform(-0.09, 0.09), 0, 0.81, 0.21, 0.19, 0.15)]
    return parts + ring(r, 5, (0.25, 0.35), (0.44, 0.60), (0.17, 0.23), 0.74) + ring(r, 2, (0.14, 0.22), (0.62, 0.72), (0.17, 0.21), 0.74)


# Which way each bundle hangs (degrees, -90 toward us), how far out, how high
# and how thick it is.
WILLOW_BUNDLES = (
    (-170, 0.37, 0.53, 0.075), (-137, 0.31, 0.66, 0.060), (-112, 0.27, 0.77, 0.045), (-52, 0.30, 0.58, 0.070),
    (-14, 0.38, 0.68, 0.060), (12, 0.35, 0.50, 0.075), (70, 0.22, 0.70, 0.080), (115, 0.24, 0.62, 0.080), (160, 0.34, 0.70, 0.070),
)


def willow_crown(r):
    """A dome high up, from which its twigs hang. Its strands hang in
    bundles, long and short, and part in front, where the trunk shows."""
    parts = [(r.uniform(-0.05, 0.05), 0, 0.88, 0.21, 0.19, 0.11)] + ring(r, 5, (0.17, 0.23), (0.78, 0.84), (0.12, 0.15), 0.62)
    for turn, out, high, wide in WILLOW_BUNDLES:
        a = math.radians(turn + r.uniform(-7, 7))
        parts.append((out * math.cos(a), out * math.sin(a), high + r.uniform(-0.02, 0.02), wide, wide, wide * 1.3))
    return parts


def fir_crown(r):
    """Tier on tier of boughs, each a little smaller and turned."""
    parts, n = [], 11
    for i in range(n):
        u = i / (n - 1)
        k = 0.225 * (1 - u) ** 0.85 + 0.022
        parts.append((r.uniform(-0.012, 0.012), r.uniform(-0.012, 0.012), 0.17 + 0.78 * u, k * r.uniform(0.92, 1.08), k, 0.040))
    return parts


def shrub_crown(r):
    """Shoots from the ground, a tuft of leaves on each; wider than tall."""
    return [(r.uniform(-0.1, 0.1), 0, 0.66, 0.34, 0.27, 0.28)] + ring(r, 6, (0.40, 0.56), (0.28, 0.46), (0.24, 0.32), 0.86)


HABITS = {
    "willow": Habit(willow_crown, Leaf((0.034, 0.050), 56, 0.34, lean=0.40, slim=0.34, droop=2.2, flat=0.10), 0.042, fork=0.30, lean=0.08, twigs=420, down=-0.1, sag=0.25, bark=("#8f7a5c", "#5c4c38")),
    "fir": Habit(fir_crown, Leaf((0.020, 0.032), 30, 0.105, lean=0.75, slim=0.20, droop=0.45, flat=0.55), 0.020, fork=0.97, lean=0.0, twigs=700, down=-0.4, sag=0.0, bark=("#7d5b43", "#4d382b"), roots=4),
    "shrub": Habit(shrub_crown, Leaf((0.075, 0.115), 18, 0.20, slim=0.50, flat=0.45), 0.030, fork=0.05, lean=0.0, twigs=105, down=-0.6, sag=0.05, roots=0),
    "oak": Habit(oak_crown, Leaf((0.030, 0.045), 26, 0.115), 0.040),
    "birch": Habit(birch_crown, Leaf((0.022, 0.034), 24, 0.115, droop=0.55, flat=0.45), 0.021, fork=0.88, lean=0.05, twigs=420, sag=0.16, bark=("#ece6da", "#8f887c"), roots=4),
    "cherry": Habit(cherry_crown, Leaf((0.022, 0.034), 32, 0.130, droop=0.42, slim=0.72), 0.036, fork=0.22, lean=0.10, twigs=330, down=-0.25, sag=0.22, bark=("#8a6357", "#573a35")),
    "fruit": Habit(fruit_crown, Leaf((0.036, 0.054), 24, 0.120, slim=0.50), 0.038, fork=0.22, lean=0.09, twigs=300),
}


class Tree:
    """One grown tree: `wood` and `leaves` (meshes, a unit tall, the foot at
    the origin), and `ends`, where its twigs end and which way they look."""

    def __init__(self, habit, seed, greens):
        how, r = HABITS.get(habit, habit), np.random.default_rng(seed)
        parts = np.array(how.crown(r))
        bones = Skeleton()
        crown, limbs = trunk(bones, r, how, parts)
        tips, outs, tones = ends(r, parts, how)
        order = np.argsort(np.linalg.norm(tips - np.array(bones.at[crown]), axis=1))
        last = [bones.reach(r, tips[i], 0.035, how.sag, crown) for i in order]
        tips, outs, tones = tips[order], outs[order], tones[order]
        ways = np.array([bones.at[i] - bones.at[bones.parent[i]] for i in last])
        thick = bones.thickness(0.0021)
        thick *= how.trunk / thick[1]
        # A limb is a limb, however few twigs found it.
        thick[limbs[:, 0].astype(int)] = np.maximum(thick[limbs[:, 0].astype(int)], limbs[:, 1] * how.trunk)
        up = np.array(bones.at)[:, 2]
        thick *= 1 + 0.55 * np.exp(-up / (how.trunk * 1.3)) * (np.arange(len(up)) < crown)
        bark = kit.timber(how.bark[0], how.bark[1], bump=0.8, vary=0)
        self.wood = [solid("wood", bones, np.maximum(thick, 0.0016), bark, how.trunk * 1.5)]
        if how.roots:
            self.wood.append(foot(how, bones, bark, seed))
        ways = foliage.unit(foliage.unit(ways) + outs * 0.8)
        points, faces, lit, tone = foliage.sprays(r, tips, ways, outs, tones, how.leaf)
        self.leaves = foliage.mesh("leaves", points, faces, lit, tone, greens)
        self.ends = tips, outs


def trunk(bones, r, how, parts):
    """The trunk to its fork and a limb to the middle of each part; gives the
    number of the first point twigs may leave from, and the limbs' points with
    how thick each is at least (1 is the trunk)."""
    way = (how.hand or r.choice((-1, 1))) * how.lean
    curve = lambda u: np.array([way * math.sin(u * 2.2) + 0.012 * math.sin(u * 9), 0.02 * math.sin(u * 5), u])
    here = bones.path(-1, [curve(u) for u in np.linspace(0, how.fork, 9)])
    trunk_points, limbs = list(range(len(bones.at))), []
    for x, y, z, *half in sorted(parts.tolist(), key=lambda p: p[2]):
        # A low part's limb leaves the trunk lower down than a high one's.
        leave = min(how.fork, max(how.fork * 0.72, z - 0.30)) if how.fork < 0.6 else z - 0.10
        start = min(trunk_points, key=lambda i: abs(bones.at[i][2] - leave))
        a, b = bones.at[start], np.array([x, y, z - half[2] * 0.35])
        k = np.linspace(0, 1, 8)[1:, None]
        # Out first, then up into its part.
        knee = a + (b - a) * (0.55, 0.55, 0.40) + r.normal(0, 0.012, 3)
        first = len(bones.at)
        bones.path(start, a * (1 - k) ** 2 + knee * 2 * k * (1 - k) + b * k ** 2)
        limbs += [(first + i, how.limb * (1 - 0.64 * i / 6)) for i in range(7)]
    return here, np.array(limbs)


def ends(r, parts, how):
    """Where twigs end: over the sides of every part that no other part
    covers, more of them on top; how each looks out, and how light it is."""
    at, out, tone = [], [], []
    base, top, high = how.light
    low, tall = (parts[:, 2] - parts[:, 5]).min(), (parts[:, 2] + parts[:, 5]).max()
    for i, p in enumerate(parts):
        middle, half = p[:3], p[3:]
        n = int(how.twigs * 4 * math.pi * half[0] * half[1])
        way = foliage.unit(r.normal(size=(n, 3)))
        way = way[way[:, 2] > how.down + r.uniform(-0.25, 0.25, len(way))]
        deep = r.uniform(0.62, 1.06, (len(way), 1))
        q = middle + way * half * deep
        free = np.ones(len(q), bool)
        for j, o in enumerate(parts):
            if j != i:
                free &= (((q - o[:3]) / o[3:]) ** 2).sum(1) > 0.62
        at.append(q[free])
        out.append(foliage.unit(way[free] / half * half.mean() + (0, 0, 0.25)))
        # A part, a drift in it, and up is lighter: each tree has several greens.
        own = r.uniform(-0.12, 0.12)
        tone.append(base + own + top * way[free][:, 2] + high * ((q[free][:, 2] - low) / (tall - low) - 0.5) + 0.10 * np.sin(q[free] @ (31.0, 17.0, 23.0) + i))
    return np.concatenate(at), np.concatenate(out), np.concatenate(tone)


def foot(how, bones, bark, seed):
    """The roots that hold it."""
    s = kit.Shape("roots", seed).use(bark)
    q, r = how.trunk, s.rnd
    for i in range(how.roots):
        a = i * math.tau / how.roots + r.uniform(-0.35, 0.35)
        c, d, far = math.cos(a), math.sin(a), r.uniform(1.9, 2.7) * q
        s.tube([(0.35 * q * c, 0.35 * q * d, 1.9 * q), (0.95 * q * c, 0.95 * q * d, 0.75 * q), (far * c, far * d, -0.25 * q)], [q * 0.30, q * 0.50, q * 0.16], 7)
    return s.mesh()
