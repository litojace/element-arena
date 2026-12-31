"""Crowns and bushes: a few uneven masses of leaves, each light on top and in
shade below, scalloped at the rim, single leaves showing at the edges and here
and there."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
import world_noise as wn
from game_view import DOWN, UNIT, UP
from noise import rgb, smooth, to_linear
from scipy.spatial import cKDTree

from . import palette as P

VIEWER = np.array([0.0, -0.76, 0.65])   # from a thing toward the game's eye
LIGHT = np.array([-0.42, -0.30, 0.86])  # the painter's: from above, a little from the left
TALL, AROUND = 150, 300                 # how finely one mass is made
DAB = 0.058                             # units, how wide one dab of leaves on a mass is


class Leafage:
    """How a kind of leaf grows: how long its leaves are (units), how many
    show at the rim and inside the light, how deep the scallops go, and how
    far the shade is from the light."""

    def __init__(self, long=(0.050, 0.078), rim=0.95, inside=0.42, scallop=0.17, depth=1.0):
        self.long, self.rim, self.inside, self.scallop, self.depth = long, rim, inside, scallop, depth


LEAFAGE = {"low": Leafage(long=(0.042, 0.062), inside=0.32, scallop=0.17, depth=1.15), "cherry": Leafage(long=(0.036, 0.055), rim=0.70, inside=0.34, scallop=0.19, depth=0.80)}
PLAIN = Leafage()


class Mass:
    """One mass of leaves: a ball at `at`, `size` across its middle, with
    puffs all over its skin."""

    def __init__(self, r, at, size, scallop):
        self.at, self.size, self.scallop = np.array(at, float), size, scallop
        self.puffs, self.wide = scattered(r, 64), r.uniform(0.26, 0.50, 64)
        many = int(4 * math.pi * (size / DAB) ** 2 * 1.3)
        self.dabs, self.tones = cKDTree(scattered(r, many)), r.uniform(-0.5, 0.5, many)

    def skin(self, ways):
        """The mass's surface along these directions; how far down between two
        puffs each point lies (0 on a puff, 1 in a crease); and the tone of the
        dab of leaves it is on."""
        angle = np.arccos(np.clip(ways @ self.puffs.T, -1, 1))
        puff = np.sqrt(np.clip(1 - (angle / self.wide) ** 2, 0, None)).max(1)
        off, dab = self.dabs.query(ways)
        # Each dab lies on the next like a shingle: a little higher in its middle.
        reach = self.size * (1 - self.scallop + self.scallop * puff) + 0.012 * np.clip(1 - off * self.size / DAB, 0, 1)
        return self.at + ways * reach[:, None] * (1, 1, 0.94), 1 - puff, self.tones[dab]

    def holds(self, p, by=1.0):
        return np.linalg.norm((p - self.at) / (1, 1, 0.94), axis=-1) < self.size * by


def scattered(r, many):
    """Directions strewn over a ball."""
    v = r.normal(size=(many, 3))
    return v / np.linalg.norm(v, axis=1)[:, None]


def masses(r, half, middle, many, scallop, level):
    """Where a crown's masses lie: uneven ones round its rim from one low side
    over the top to the other, and two in front of them, low down, uneven too
    unless the crown stands `level` on the ground; the heart behind them."""
    out = []
    spots = np.linspace(-0.16, 1.16, many - 2) + r.uniform(-0.055, 0.055, many - 2)
    # On the ground they are smaller, so that each shows; one of them leads.
    sizes = r.uniform(0.27, 0.38, many - 2) if level else r.uniform(0.40, 0.50, many - 2)
    sizes[r.integers(1, many - 3)] = 0.46 if level else 0.56
    for turn, k in zip(spots, sizes):
        size, a = k * half[0], math.pi * (1 - turn)
        out.append(Mass(r, (math.cos(a) * (half[0] - size), r.uniform(-0.10, 0.12) * half[1], middle + math.sin(a) * (half[2] - size * 0.94)), size, scallop))
    lean = r.uniform(-0.08, 0.08)
    big = r.choice((-1, 1))
    for side, k, low in ((big, r.uniform(0.40, 0.46) if level else r.uniform(0.48, 0.56), 0.12), (-big, *((0.38, 0.14) if level else (r.uniform(0.38, 0.45), 0.40)))):
        size = k * half[0]
        out.append(Mass(r, ((side * (0.40 if level else 0.30) + lean) * half[0], -0.42 * half[1], middle - low * half[2]), size, scallop))
    if not level:
        fill(out, half, middle)
        # The heart behind them all: no sky through the crown, none over the trunk.
        out.append(Mass(r, (0, 0.10 * half[1], middle - 0.27 * half[2]), 0.62 * half[0], scallop))
    return out


def fill(all_, half, middle):
    """Moves the masses so that, as the game sees them, they reach every side
    of the egg: a crown always comes down to its trunk."""
    seen = lambda m: m.at[2] + m.at[1] * DOWN / UP
    round_ = UNIT / UP
    for axis, where, size, want in ((0, lambda m: m.at[0], 1.0, (-half[0], half[0])), (2, seen, round_, (middle - half[2], middle + half[2]))):
        first, last = min(all_, key=lambda m: where(m) - m.size * size), max(all_, key=lambda m: where(m) + m.size * size)
        a, b = where(first), where(last)
        to_a, to_b = want[0] + first.size * size, want[1] - last.size * size
        for m in all_:
            m.at[axis] += (to_a - a) + (where(m) - a) / (b - a) * ((to_b - b) - (to_a - a))


def toward(a, b, t):
    """From color `a` to `b`, each point by its own share `t`."""
    return a + (b - a) * np.asarray(t)[..., None]


def tone(kind, p, way, crease, dab, half, middle, depth, seed):
    """A point's color (screen): the shade, body or light of its leaves, in
    broad clear parts with a dabbed edge between them."""
    shade, body, light = (rgb(c) for c in P.LEAVES[kind])
    broad = wn.at(p[:, 0] * 100, p[:, 2] * 100, 42, seed + 1, 2) - 0.5
    t = way @ LIGHT * 0.62 + (p[:, 2] - middle) / half[2] * 0.30 + dab * 0.46 + broad * 0.30 - crease * 0.42
    deep = toward(body, shade * (0.70, 0.74, 0.82), depth)
    return toward(toward(deep, body, smooth(-0.30, 0.12, t)), light, smooth(0.17, 0.52, t) * 0.92)


def ball(mass, others, kind, how, half, middle, seed, fine):
    """A mass as points, faces and colors; darker where it meets another."""
    tall, around = round(TALL * fine), round(AROUND * fine)
    up, a = np.meshgrid(np.linspace(-1, 1, tall) * math.pi / 2, np.arange(around) * math.tau / around, indexing="ij")
    ways = np.stack([np.cos(up) * np.cos(a), np.cos(up) * np.sin(a), np.sin(up)], -1).reshape(-1, 3)
    p, crease, dab = mass.skin(ways)
    color = tone(kind, p, ways, crease, dab, half, middle, how.depth, seed)
    for o in others:
        near = np.linalg.norm(p - o.at, axis=1) / o.size
        color = color * (1 - 0.30 * how.depth * smooth(1.32, 0.98, near) * (p[:, 2] < o.at[2] + 0.35 * o.size))[:, None]
    i, j = (v.ravel() for v in np.meshgrid(np.arange(tall - 1), np.arange(around), indexing="ij"))
    k = (j + 1) % around
    return p, np.stack([i * around + j, i * around + k, (i + 1) * around + k, (i + 1) * around + j], -1), color


def leaves_on(r, mass, others, kind, how, half, middle, seed, thick):
    """Single leaves on a mass, each lying on it like a shingle: thick along
    the rim we see it end at, a drift of them here and there inside."""
    n = int(thick * mass.size ** 2)
    z = r.uniform(-0.75, 1, n)
    a = r.uniform(0, math.tau, n)
    ways = np.stack([np.sqrt(1 - z * z) * np.cos(a), np.sqrt(1 - z * z) * np.sin(a), z], -1)
    p, crease, dab = mass.skin(ways)
    facing = ways @ VIEWER
    drift = smooth(0.52, 0.66, wn.at(p[:, 0] * 100, p[:, 2] * 100, 26, seed + 5, 2))
    chance = np.where(np.abs(facing) < 0.42, how.rim, how.inside * (0.18 + 1.9 * drift))
    keep = (facing > -0.42) & (r.random(n) < chance)
    for o in others:
        keep &= ~o.holds(p, 0.95)
    p, ways, crease, dab = p[keep], ways[keep], crease[keep], dab[keep]
    m = len(p)
    down = np.stack([r.uniform(-0.8, 0.8, m), r.uniform(-0.8, 0.8, m), -np.ones(m)], -1)
    one = lambda v: v / np.maximum(np.linalg.norm(v, axis=1), 1e-6)[:, None]
    way = one(one(down - ways * (down * ways).sum(1)[:, None]) + ways * r.uniform(0.2, 0.55, m)[:, None])
    long = r.uniform(*how.long, m)[:, None]
    side, fold = one(np.cross(way, ways)) * long * 0.42, ways * long * 0.12
    co = np.stack([p, p + way * long * 0.32 + side, p + way * long * 0.70 + side * 0.78, p + way * long, p + way * long * 0.70 - side * 0.78, p + way * long * 0.32 - side, p + way * long * 0.5 + fold], 1)
    color = tone(kind, p, ways, crease * 0.4, dab, half, middle, how.depth, seed) * r.uniform(0.90, 1.16, m)[:, None]
    tint = np.repeat(color[:, None], 7, 1) * np.array([0.86, 0.96, 1.0, 1.04, 1.0, 0.96, 1.06])[None, :, None]
    faces = (np.arange(m)[:, None, None] * 7 + np.array([(0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 4, 6), (4, 5, 6), (5, 0, 6)])[None]).reshape(-1, 3)
    return co.reshape(-1, 3), faces, tint.reshape(-1, 3)


def crown(name, seed, kind, half, middle, many, thick=5200, level=False, fine=1.0):
    """A crown of `many` masses inside an egg, `half` its half sizes and
    `middle` its height (units); one seen small needs to be less `fine`.
    Returns its mesh and its masses."""
    r = np.random.default_rng(int.from_bytes(str(seed).encode(), "little") % 2**32)
    grain, how = int(r.integers(1000)), LEAFAGE["low"] if level else LEAFAGE.get(kind, PLAIN)
    all_ = masses(r, half, middle, many, how.scallop, level)
    points, faces, colors, first = [], [], [], 0
    for m in all_:
        others = [o for o in all_ if o is not m]
        p, f, c = ball(m, others, kind, how, half, middle, grain, fine)
        lp, lf, lc = leaves_on(r, m, others, kind, how, half, middle, grain, thick)
        # Quads and leaves in one table: a quad is two triangles.
        f = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])
        points += [p, lp]
        faces += [f + first, lf + first + len(p)]
        colors += [c, lc]
        first += len(p) + len(lp)
    tint = to_linear(np.clip(np.concatenate(colors), 0, 1))
    return kit.raw_mesh(name, np.concatenate(points), np.concatenate(faces), kit.tinted("leafage", rough=0.9), tint), all_


def on_top(r, all_, many, apart, low=-0.2):
    """Spots on the crown's skin that we can see, not too near each other:
    each a point and the way it faces."""
    spots = []
    for _ in range(4000):
        if len(spots) == many:
            break
        m = all_[int(r.integers(len(all_)))]
        a, up = r.uniform(math.pi, math.tau), r.uniform(low, 0.85)
        way = np.array([math.sqrt(1 - up * up) * math.cos(a), math.sqrt(1 - up * up) * math.sin(a), up])
        p = m.skin(way[None])[0][0] + way * 0.012
        if not any(o.holds(p) for o in all_ if o is not m) and all(math.dist(p, q) > apart for q, _ in spots):
            spots.append((p, way))
    return spots
