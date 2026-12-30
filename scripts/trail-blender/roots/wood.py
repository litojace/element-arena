"""Old roots: twisted limbs of wood with strands grown round them, that
splay where they meet a floor, and the light that can run in them."""
import math

import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree

import kit
from camera import GROUND
from kinds import FIRE, THING
from kit import Shape, hue

from . import palette as P
from .cut import high


US = (0.0, -GROUND.cos, GROUND.sin)  # the way to the camera


def bark(n=0):
    return hue((P.BARK, P.BARK_LIT, P.BARK_DARK)[n % 3], second=(P.BARK_DARK, P.BARK, "#40343c")[n % 3], moss=P.MOSS, mossy=0.55, mottle=0.18, grain=20, bump=0.8, worn=0.30, vary=0.04)


def seen(points, y0, y1):
    """Points of the picture (x, row) in the land, going from y0 to y1."""
    n = len(points) - 1
    ys = [y0 + (y1 - y0) * i / n for i in range(n + 1)]
    return [(x / 100, y, high(row, y)) for (x, row), y in zip(points, ys)]


def smooth_line(points, per=14):
    """A smooth line (Catmull-Rom) through the points."""
    p = np.array(points, float)
    p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    out = []
    for i in range(1, len(p) - 2):
        for u in np.arange(per) / per:
            a, b, c, d = p[i - 1:i + 3]
            out.append(0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out + [p[-2]])


def limb(s, path, thick, seed, ridges=5, n=30):
    """The body: ridged, its ridges winding slowly round it."""
    way = np.gradient(path, axis=0)
    way /= np.linalg.norm(way, axis=1)[:, None]
    side = np.cross(way, (0.0, 1.0, 0.0))
    side /= np.maximum(np.linalg.norm(side, axis=1), 1e-6)[:, None]
    up = np.cross(side, way)
    r = np.random.default_rng(seed)
    a = np.arange(n + 1) * math.tau / n
    p0, p1, turn = r.uniform(0, 6, 3)
    long = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    rows = []
    for i, c in enumerate(path):
        wind = long[i] * (0.8 + 0.25 * turn)
        k = 1 + 0.11 * np.abs(np.sin(ridges / 2 * (a + wind * 0.5) + p0)) + 0.05 * np.sin(9 * a - wind + p1) + 0.06 * math.sin(long[i] * 4.1 + p1)
        ring = c + (side[i] * np.cos(a)[:, None] + up[i] * np.sin(a)[:, None]) * (thick[i] * k)[:, None]
        rows.append([tuple(q) for q in ring])
    s.sheet(rows[::-1])
    return side, up


def strand(path, side, up, thick, phase, wind, out=0.86):
    """A line that winds round a limb, on its skin."""
    long = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
    a = phase + long * wind
    return path + (side * np.cos(a)[:, None] + up * np.sin(a)[:, None]) * (thick * out)[:, None]


def flare(s, path, along, seed, ground, lobes=7):
    """How it holds the floor: its foot widens into ridges, and each ridge
    goes on over the ground as a root and under it."""
    r = np.random.default_rng(seed + 5)
    a = np.linspace(0, math.tau, 97)
    foot, thick = path[-1], float(along[-1])
    level = float(ground(foot[0], foot[1]))
    ways = [i * math.tau / lobes + float(r.uniform(-0.22, 0.22)) for i in range(lobes)]
    far = [float(r.uniform(0.75, 1.35)) for _ in ways]
    # the ones behind it go straight into the bank
    far = [k * (0.35 if math.sin(w) > 0.2 else 1) for w, k in zip(ways, far)]
    ridge = np.max([k * np.exp(-((np.angle(np.exp(1j * (a - w))) / 0.27) ** 2)) for w, k in zip(ways, far)], 0)
    rows = []
    for t in np.linspace(0, 1, 20):
        z = level + 3.0 * thick * (1 - t) ** 1.7 - 0.12 * thick * t
        i = int(np.argmin(np.abs(path[:, 2] - z)))
        mid = path[i]
        # out of the wood itself, so its top never shows
        reach = along[i] * (0.90 + 0.76 * t ** 1.1) + thick * ridge * (0.35 * t ** 1.5 + 1.45 * t ** 4)
        rows.append([(mid[0] + q * math.cos(b), mid[1] + q * math.sin(b) * 0.9, z) for q, b in zip(reach, a)])
    s.sheet(rows[::-1])
    for i, (w, k) in enumerate(zip(ways, far)):
        bend, long = float(r.uniform(-0.6, 0.6)), thick * k * float(r.uniform(2.0, 3.0))
        pts, rad = [], []
        for u in np.linspace(0, 1, 10):
            d = thick * (1.2 + 0.9 * k) + long * u
            x, y = foot[0] + d * math.cos(w + bend * u), foot[1] + d * math.sin(w + bend * u) * 0.9
            rad.append(thick * (0.24 * (1 - u) ** 0.8 + 0.03))
            pts.append((x, y, min(float(ground(x, y)), level + 0.12) + rad[-1] * (0.55 - 1.7 * u * u)))
        s.tube([(foot[0] + thick * 0.6 * math.cos(w), foot[1] + thick * 0.5 * math.sin(w), level + 0.30 * thick)] + pts, [thick * 0.26] + rad, 10)


def sunk(path, thick):
    """The path and its thickness, going on down under the floor: a limb that
    ended at the floor would show its cut end in front, where it leans."""
    way = path[-1] - path[-2]
    way = way / np.linalg.norm(way)
    more, at = [], path[-1]
    for u in np.linspace(0, 1, 8)[1:]:
        way = way * (1 - u) + np.array((0.0, 0.0, -1.0)) * u
        way = way / np.linalg.norm(way)
        at = at + way * thick[-1] * 0.4
        more.append(at)
    return np.vstack([path, more]), np.concatenate([thick, np.full(len(more), thick[-1])])


class Root:
    """One root through `points` in the land, from r0 thick to r1."""

    def __init__(self, points, r0, r1, seed, *, swell=0.0, ground=None, strands=3, tone=0):
        self.path = smooth_line(points)
        u = np.linspace(0, 1, len(self.path))
        self.thick = (r0 + (r1 - r0) * u) * (1 + swell * np.clip((u - 0.72) / 0.28, 0, 1) ** 2)
        foot = self.path, self.thick
        if ground:
            self.path, self.thick = sunk(*foot)
        s = Shape("root", seed)
        s.use(bark(tone))
        self.side, self.up = limb(s, self.path, self.thick, seed)
        for i in range(strands):
            line = strand(self.path, self.side, self.up, self.thick, i * 2.2 + seed, 0.9 if i % 2 else -0.7, 0.92)
            s.use(bark(tone + 1 + i)).tube([tuple(p) for p in line], list(self.thick * (0.24 - 0.04 * (i % 2)) + 0.004), 8)
        if ground:
            flare(s.use(bark(tone)), *foot, seed, ground)
        self.wood = BVHTree.FromPolygons(s.v, s.f)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)

    def on_skin(self, out):
        """The path pushed out, each point its own way, onto the wood."""
        far = []
        for p, way, thick in zip(self.path, out, self.thick):
            reach = 3.2 * thick
            hit = self.wood.ray_cast(Vector(p + way * reach), Vector(-way), reach)
            far.append(reach - hit[3] if hit[0] else thick)
        # over the ridges' tops, not down into each furrow
        wide = np.pad(np.array(far), 2, "edge")
        tops = np.max([wide[i:len(wide) - 4 + i] for i in range(5)], 0)
        even = np.convolve(np.pad(tops, 2, "edge"), np.ones(5) / 5, "valid")
        return self.path + out * even[:, None]

    def shine(self, colour, seed, *, start=0.0, many=3, wide=0.022):
        """A note's light running down inside it."""
        s = Shape("vein", seed)
        glow, core = hue(colour, glow=1.0, mottle=0.04, worn=0, vary=0), hue("#fffaf0", glow=1.0, mottle=0, worn=0, vary=0)
        a = int(start * len(self.path))
        # on the side of it we see
        way = np.gradient(self.path, axis=0)
        across = np.cross(way, US)
        across /= np.linalg.norm(across, axis=1)[:, None]
        toward = np.cross(across, way)
        toward /= np.linalg.norm(toward, axis=1)[:, None]
        long = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(self.path, axis=0), axis=1))])
        for i in range(many):
            sway = np.sin(long * (2.0 + 0.5 * i) + seed + i * 2.1) * 0.50 + (i - (many - 1) / 2) * 0.62
            line = self.on_skin(across * np.sin(sway)[:, None] + toward * np.cos(sway)[:, None])
            pts = [tuple(p) for p in line[a:]]
            # from a point: it comes out of the wood
            thin = np.linspace(0.6, 1.0, len(pts)) * np.clip((np.arange(len(pts)) + 0.5) / 12, 0, 1) * wide * (1.0 if i == 0 else 0.6)
            s.use(glow).tube(pts, list(thin), 7)
            if i == 0:
                s.use(core).tube([(x, y - 0.016, z + 0.006) for x, y, z in pts], list(thin * 0.45), 6)
        kit.stand(s.mesh(), (0, 0, 0), index=FIRE).visible_shadow = False


def rootlets(name, places, seed, long=(0.12, 0.42)):
    """Thin roots hanging from an edge: `places` are (x, y, z)."""
    r = np.random.default_rng(seed)
    s = Shape(name, seed)
    for x, y, z in places:
        l, a, b = float(r.uniform(*long)), float(r.uniform(-0.10, 0.10)), float(r.uniform(-0.06, 0.06))
        k = float(r.uniform(0.008, 0.020))
        s.use(bark(int(r.integers(3)))).tube([(x, y, z + 0.05), (x + a * 0.4, y - 0.02, z - 0.3 * l), (x + a + b, y - 0.02, z - 0.7 * l), (x + a - b, y, z - l)], [k, k * 0.8, k * 0.5, 0.002], 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
