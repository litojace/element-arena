"""Basalt as it cools: columns of five to seven sides, side by side. The same
cells give the floor its seams and the columns beyond it their shapes."""
import courtkit  # noqa: F401
import numpy as np

from built import Built, at
from . import palette as P
from . import plan

SQUASH = 0.65
ROW = plan.COLUMN * np.sqrt(3) / 2
# How many places away a column can still touch this one.
REACH = (-2, -1, 0, 1, 2)


def roll(i, j, k):
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def middle(i, j):
    """Where column (i, j) has its middle, in px across and px of true ground."""
    far, way = plan.STRAY * np.sqrt(roll(i, j, 1)), 2 * np.pi * roll(i, j, 2)
    return (i + 0.5 * np.mod(j, 2)) * plan.COLUMN + far * np.cos(way), j * ROW + far * np.sin(way)


def push(i, j):
    """How much bigger than its neighbors column (i, j) grew (px2): a seam lies nearer the smaller one."""
    return 2 * plan.COLUMN * plan.PUSH * (roll(i, j, 4) - 0.5)


def cells(x, y):
    """Px to the nearest seam, and the number of the column each spot is on."""
    v = y / SQUASH
    j0 = np.floor(v / ROW + 0.5)
    near = [(j0 + dj, np.floor(x / plan.COLUMN - 0.5 * np.mod(j0 + dj, 2) + 0.5) + di) for dj in REACH for di in REACH]
    best, bi, bj = np.full(x.shape, np.inf), 0 * x, 0 * x
    for j, i in near:
        a, b = middle(i, j)
        d = (x - a) ** 2 + (v - b) ** 2 - push(i, j)
        closer = d < best
        best, bi, bj = np.where(closer, d, best), np.where(closer, i, bi), np.where(closer, j, bj)
    a0, b0 = middle(bi, bj)
    edge = np.full(x.shape, np.inf)
    for j, i in near:
        a, b = middle(i, j)
        wide = np.hypot(a - a0, b - b0)
        gap = ((x - a) ** 2 + (v - b) ** 2 - push(i, j) - best) / (2 * np.maximum(wide, 1))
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
    for dj in REACH:
        for di in REACH:
            if di or dj:
                c, d = middle(i + di, j + dj)
                t = 0.5 + (push(i, j) - push(i + di, j + dj)) / (2 * ((c - a) ** 2 + (d - b) ** 2))
                points = cut(points, a + (c - a) * t, b + (d - b) * t, c - a, d - b)
    return points


def beyond(points):
    """What of a column lies past the floor's edge: one piece for each side it
    is on. A column clear of the floor stays whole."""
    deep = 900 / SQUASH
    front, rest = cut(points, 0, deep, 0, -1), cut(points, 0, deep, 0, 1)
    if not rest:
        return dict(front=front)
    if max(x for x, _ in rest) <= 0:
        return dict(front=front, left=rest)
    if min(x for x, _ in rest) >= 1600:
        return dict(front=front, right=rest)
    if max(y for _, y in rest) <= 0:
        return dict(front=front, back=rest)
    between = cut(rest, 0, 0, 0, -1)
    return dict(front=front, back=cut(rest, 0, 0, 0, 1), left=cut(between, 0, 0, 1, 0) if between else [], right=cut(between, 1600, 0, -1, 0) if between else [])


def worn_back(side, points, i, j):
    """A stone at the floor's side, its edge broken off a little way out and at
    a slant of its own: a cooled flow's edge is never ruled."""
    way = 1 if side == "left" else -1
    line, tilt = (0 if side == "left" else 1600), plan.SLANT * (2 * roll(i, j, 8) - 1)
    if min(abs(x - line) for x, _ in points) > 1:
        return points
    middle_y = sum(y for _, y in points) / len(points)
    back = plan.WORN[0] + (plan.WORN[1] - plan.WORN[0]) * roll(i, j, 7)
    return cut(points, line - way * back, middle_y, way * np.cos(tilt), np.sin(tilt))


def height(side, x, y, chance):
    """How high a column stands, drawn px up; None where there is none."""
    s, out = plan.SHELF, max(-x, x - 1600, 0)
    def sinking(past):
        """Down and down until the clouds close over them."""
        return None if past > plan.SINKS else -40 - plan.FALL * past - 46 * chance
    if side == "front":
        # It rounds off toward both sides, as a rim does.
        far = y - 900 + 0.55 * max(-x - 60, x - 1660, 0)
        for reach, up in plan.STEPS:
            if far < reach * (0.73 + 0.24 * chance):
                down = sinking(out - s["side"]) if out > s["side"] else up
                return None if down is None else min(up - 16 * chance, down)
        return None
    if out < s["side"] * (0.9 + 0.2 * chance) and y > plan.LIP * (0.94 + 0.12 * chance):
        return s["low"] + s["more"] * chance
    c = plan.CRATER
    if y < plan.LIP and np.hypot((x - c["x"]) / c["wide"], (y - c["y"]) / c["deep"]) < 0.98:
        return None
    past = max(out - s["side"], 0.45 * (plan.LIP - y))
    if y < plan.LIP and out < s["side"]:
        return max(-50 - 0.9 * past, c["up"] + 62) - 40 * chance   # the crater's wall, over its lake
    return sinking(past)


def column(s, sides, top, points, up, foot):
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
    def band(a, b):
        return [at(*p) for p in (*a, *b)], [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)]
    s.use(sides).add(*band(rings[0], rings[1]))
    s.use(top)
    for a, b in zip(rings[1:], rings[2:]):
        s.add(*band(a, b))
    s.add([at(*p) for p in rings[3]], [tuple(range(n))])


def stand():
    """Every column past the floor's edge."""
    shapes, rock, earth = [Built(f"columns-{k}") for k in range(3)], [P.basalt(k) for k in range(3)], [P.earth(k) for k in range(3)]
    for j in range(-8, 24):
        for i in range(-6, 20):
            tone, chance = int(roll(i, j, 5) * 2.999), float(roll(i, j, 3))
            for side, points in beyond(outline(i, j)).items():
                if len(points) < 3:
                    continue
                a, b = middle(i, j)
                up = height(side, float(a), float(b) * SQUASH, chance)
                if up is not None:
                    # Up where the camp is, earth and ash are trodden over their tops.
                    top = earth if up > 0 else rock
                    if side in ("left", "right") and up > 0:
                        # Low rock shows where the stone has broken off.
                        column(shapes[tone], rock[tone], rock[tone], points, 0.0, plan.BELOW)
                        points = worn_back(side, points, i, j)
                    column(shapes[tone], rock[tone], top[tone], points, float(up), plan.BELOW)
    for s in shapes:
        s.done()
