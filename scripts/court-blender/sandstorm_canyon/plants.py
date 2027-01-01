"""What grows in the canyon. Each stands on its own origin, in units."""
import math

import courtkit  # noqa: F401
from kit import Shape, hue

from . import palette as P


def _skin():
    return hue(P.CACTUS, second=P.CACTUS_LIT, mottle=0.10, grain=18, bump=0.2, worn=0.25, vary=0.05)


def _ribbed(s, path, radii, ribs=9):
    """A cactus's stem along a path in the x-z plane, grooved between its ribs."""
    n = ribs * 6
    grid = []
    for i, ((x, z), r) in enumerate(zip(path, radii)):
        a, b = path[max(i - 1, 0)], path[min(i + 1, len(path) - 1)]
        way = math.atan2(b[1] - a[1], b[0] - a[0])
        across = (math.sin(way), -math.cos(way))
        row = []
        for k in range(n + 1):
            t = k * math.tau / n
            q = r * (1 - 0.16 * (0.5 - 0.5 * math.cos(ribs * t)) ** 0.6)
            row.append((x + across[0] * q * math.cos(t), -q * math.sin(t), z + across[1] * q * math.cos(t)))
        grid.append(row)
    return s.sheet(grid)


def _limb(points, r):
    """Points along a limb with its round end, and its radius at each."""
    path, radii = [], []
    for (x0, z0), (x1, z1) in zip(points, points[1:]):
        for k in range(6):
            u = k / 6
            path.append((x0 + (x1 - x0) * u, z0 + (z1 - z0) * u))
            radii.append(r)
    (xa, za), (xb, zb) = points[-2], points[-1]
    d = math.hypot(xb - xa, zb - za)
    for k in range(7):
        a = k / 6 * math.pi / 2
        path.append((xb + (xb - xa) / d * r * math.sin(a), zb + (zb - za) / d * r * math.sin(a)))
        radii.append(max(r * math.cos(a), 0.002))
    return path, radii


def _elbow(x, z, side, reach, up, r):
    """An arm that leaves the stem level and turns up."""
    pts = [(x, z)]
    for k in range(7):
        a = k / 6 * math.pi / 2
        pts.append((x + side * (reach * 0.45 + reach * 0.55 * math.sin(a)), z + reach * 0.55 * (1 - math.cos(a))))
    pts.append((x + side * reach, z + up))
    return _limb(pts, r)


def saguaro(seed, tall=1.25, arms=((1, 0.42, 0.26, 0.52), (-1, 0.60, 0.22, 0.34))):
    s = Shape("saguaro", seed).use(_skin())
    r = 0.095
    _ribbed(s, *_limb([(0, -0.03), (0.01, tall * 0.5), (0, tall - r)], r), ribs=11)
    for side, at, reach, up in arms:
        _ribbed(s, *_elbow(0, tall * at, side, reach, up, r * 0.68), ribs=8)
    s.use(hue(P.BLOOM, worn=0, mottle=0.05))
    for k in range(5):
        a = s.rnd.uniform(0, math.tau)
        s.ball((0.045 * math.cos(a), 0.045 * math.sin(a), tall + 0.012), 0.022, (1, 1, 0.8), 1)
    return s.mesh()


def barrel(seed):
    s = Shape("barrel", seed).use(_skin())
    r = 0.15
    path = [(0, r * 0.95 * (1 - math.cos(a))) for a in (k / 12 * math.pi for k in range(13))]
    radii = [max(0.004, r * math.sin(k / 12 * math.pi) ** 0.75) for k in range(13)]
    _ribbed(s, path, radii, ribs=13)
    s.use(hue(P.BLOOM, worn=0, mottle=0.05))
    for k in range(6):
        a = k * math.tau / 6
        s.ball((0.05 * math.cos(a), 0.05 * math.sin(a), 0.285), 0.026, (1, 1, 0.7), 1)
    return s.mesh()


def prickly_pear(seed):
    s = Shape("pear", seed).use(_skin())
    pads = [(0, 0, 0.13, 0.16, 0.0)]
    for side in (-1, 1):
        pads.append((side * 0.11, 0.17 + 0.03 * side, 0.10, 0.13, side * 0.55))
        pads.append((side * 0.20, 0.33 + 0.02 * side, 0.075, 0.095, side * 0.8 * s.rnd.uniform(0.6, 1.1)))
    pads.append((0.02, 0.30, 0.09, 0.12, 0.1))
    for x, z, w, h, lean in pads:
        s.move((x, s.rnd.uniform(-0.03, 0.03), z), (0, lean, s.rnd.uniform(-0.5, 0.5))).use(_skin()).ball((0, 0, h * 0.9), 1, (w, 0.035, h), 3, 0.05)
        if z > 0.25:
            s.use(hue(P.BLOOM, worn=0, mottle=0.05))
            for k in (-1, 0, 1):
                s.ball((k * w * 0.55, 0, h * (1.86 - 0.18 * abs(k))), 0.024, (1, 1, 1.3), 1)
    s.move()
    return s.mesh()


def dry_grass(seed):
    """A tussock: stiff blades that fan out from one root."""
    s = Shape("tussock", seed)
    for k in range(34):
        s.use(hue(P.SAGE[k % 3], worn=0, mottle=0.08, vary=0.06))
        a, lean, long = s.rnd.uniform(0, math.tau), s.rnd.uniform(0.15, 0.95), s.rnd.uniform(0.13, 0.25)
        tip = (math.cos(a) * long * lean, math.sin(a) * long * lean, long * (1.1 - 0.55 * lean))
        s.tube([(0, 0, 0), (tip[0] * 0.45, tip[1] * 0.45, tip[2] * 0.62), tip], [0.009, 0.007, 0.001], 4)
    return s.mesh()
