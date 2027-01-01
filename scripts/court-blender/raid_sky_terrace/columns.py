"""Basalt as it cools: columns of five to seven sides, side by side. The same
cells give the floor its seams and the columns beyond it their shapes."""
import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan

SQUASH = 0.65
ROW = plan.COLUMN * np.sqrt(3) / 2


def roll(i, j, k):
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def middle(i, j):
    """Where column (i, j) has its middle, in px across and px of true ground."""
    far, way = plan.STRAY * np.sqrt(roll(i, j, 1)), 2 * np.pi * roll(i, j, 2)
    return (i + 0.5 * np.mod(j, 2)) * plan.COLUMN + far * np.cos(way), j * ROW + far * np.sin(way)


def cells(x, y):
    """Px to the nearest seam, and the number of the column each spot is on."""
    v = y / SQUASH
    j0 = np.floor(v / ROW + 0.5)
    near = [(j0 + dj, np.floor(x / plan.COLUMN - 0.5 * np.mod(j0 + dj, 2) + 0.5) + di) for dj in (-1, 0, 1) for di in (-1, 0, 1)]
    best, bi, bj = np.full(x.shape, np.inf), 0 * x, 0 * x
    for j, i in near:
        a, b = middle(i, j)
        d = (x - a) ** 2 + (v - b) ** 2
        closer = d < best
        best, bi, bj = np.where(closer, d, best), np.where(closer, i, bi), np.where(closer, j, bj)
    a0, b0 = middle(bi, bj)
    edge = np.full(x.shape, np.inf)
    for j, i in near:
        a, b = middle(i, j)
        wide = np.hypot(a - a0, b - b0)
        gap = ((x - a) ** 2 + (v - b) ** 2 - best) / (2 * np.maximum(wide, 1))
        edge = np.where(wide > 1, np.minimum(edge, gap), edge)
    return edge, bi, bj


def cut(points, px, py, nx, ny):
    """The part of a polygon on the far side of a line through (px, py), from its normal."""
    out = []
    for (ax, ay), (bx, by) in zip(points, points[1:] + points[:1]):
        da, db = (ax - px) * nx + (ay - py) * ny, (bx - px) * nx + (by - py) * ny
        if da <= 0:
            out.append((ax, ay))
        if da * db < 0:
            t = da / (da - db)
            out.append((ax + t * (bx - ax), ay + t * (by - ay)))
    return out


def outline(i, j):
    """A column's corners (px across, px of true ground)."""
    a, b = middle(i, j)
    points = [(a - 200, b - 200), (a + 200, b - 200), (a + 200, b + 200), (a - 200, b + 200)]
    for dj in (-2, -1, 0, 1, 2):
        for di in (-2, -1, 0, 1, 2):
            if di or dj:
                c, d = middle(i + di, j + dj)
                points = cut(points, (a + c) / 2, (b + d) / 2, c - a, d - b)
    return points


def beyond(points):
    """What of a column lies past the floor's edge: one piece for each side it is on."""
    deep = 900 / SQUASH
    back = cut(points, 0, 0, 0, 1)
    front = cut(points, 0, deep, 0, -1)
    between = cut(cut(points, 0, 0, 0, -1), 0, deep, 0, 1)
    return dict(back=back, front=front, left=cut(between, 0, 0, 1, 0) if between else [], right=cut(between, 1600, 0, -1, 0) if between else [])


def height(side, x, y, chance):
    """How high a column stands, drawn px up; None where there is none."""
    s = plan.SHELF
    if side == "front":
        # It rounds off toward both sides, as a rim does.
        far = y - 900 + 0.55 * max(-x - 60, x - 1660, 0)
        for out, up in plan.STEPS:
            if far < out * (0.73 + 0.24 * chance):
                return up - 16 * chance
        return None
    out = max(-x, x - 1600, 0)
    if out < s["side"] * (0.9 + 0.2 * chance) and y > plan.LIP * (0.94 + 0.12 * chance):
        return s["low"] + s["more"] * chance
    c = plan.CRATER
    if y < plan.LIP and np.hypot((x - c["x"]) / c["wide"], (y - c["y"]) / c["deep"]) < 0.98:
        return None
    past = max(out - s["side"], 0.45 * (plan.LIP - y))
    if y < plan.LIP and out < s["side"]:
        return max(-50 - 0.9 * past, c["up"] + 62) - 40 * chance   # the crater's wall, over its lake
    return None if past > 190 else -50 - 0.9 * past - 40 * chance


def column(s, points, up, foot):
    """One column: straight sides, its top's edge worn round."""
    area = sum(a * d - c * b for (a, b), (c, d) in zip(points, points[1:] + points[:1]))
    if abs(area) < 240:
        return
    if area > 0:   # counterclockwise as we look down on it
        points = points[::-1]
    n, mx, my = len(points), sum(p[0] for p in points) / len(points), sum(p[1] for p in points) / len(points)
    def ring(inset, h):
        out = []
        for a, b in points:
            far = max(1, np.hypot(a - mx, b - my))
            k = max(0.2, 1 - inset / far)
            out.append((mx + (a - mx) * k, (my + (b - my) * k) * SQUASH, h))
        return out
    rings = [ring(1.2, foot), ring(1.2, up - 5), ring(2.4, up - 1.8), ring(6.0, up)]
    faces = [(r * n + k, r * n + (k + 1) % n, (r + 1) * n + (k + 1) % n, (r + 1) * n + k) for r in range(3) for k in range(n)]
    s.add([at(*p) for one in rings for p in one], [*faces, tuple(range(3 * n, 4 * n))])


def stand():
    """Every column past the floor's edge."""
    shapes = [Built(f"columns-{k}") for k in range(3)]
    for k, s in enumerate(shapes):
        s.use(P.basalt(k))
    for j in range(-8, 24):
        for i in range(-6, 20):
            tone, chance = shapes[int(roll(i, j, 5) * 2.999)], float(roll(i, j, 3))
            for side, points in beyond(outline(i, j)).items():
                if len(points) < 3:
                    continue
                a, b = middle(i, j)
                up = height(side, float(a), float(b) * SQUASH, chance)
                if up is not None:
                    column(tone, points, float(up), plan.BELOW)
    for s in shapes:
        s.done()
