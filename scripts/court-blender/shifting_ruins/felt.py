"""Felt cut and sewn: patches with a soft thick edge, strips along a line, and
running stitch. Everything is given in the game's px and lies flat on the rug,
a px or two thick: nobody trips over it."""
import math

import courtkit  # noqa: F401
import numpy as np

from game_view import place

SUNK = 2.2     # px a patch's edge reaches down, into the quilt's seams
SQUASH = 0.65  # a circle on the floor, in the game's px


def oval(x, y, rx, ry=None, n=48):
    """A ring of points; a circle on the floor when only `rx` is given."""
    a = np.arange(n) * math.tau / n
    return np.stack([x + rx * np.cos(a), y + (rx * SQUASH if ry is None else ry) * np.sin(a)], -1)


def blob(x, y, rx, ry, uneven, seed, n=72):
    """A cut-out a child's hand might draw: an oval with slow bulges."""
    r, a = np.random.default_rng(seed), np.arange(n) * math.tau / n
    k = 1 + uneven * sum(np.sin(a * m + r.uniform(0, 6.3)) / m ** 0.7 for m in (2, 3, 5))
    return np.stack([x + rx * k * np.cos(a), y + ry * k * np.sin(a)], -1)


def rounded(x0, y0, x1, y1, r, n=8):
    """A rectangle with round corners (round on the floor)."""
    ry, out = r * SQUASH, []
    for cx, cy, at in ((x1 - r, y1 - ry, 0), (x0 + r, y1 - ry, 1), (x0 + r, y0 + ry, 2), (x1 - r, y0 + ry, 3)):
        a = (at + np.linspace(0, 1, n)) * math.pi / 2
        out.append(np.stack([cx + r * np.cos(a), cy + ry * np.sin(a)], -1))
    return np.concatenate(out)


SHAPES = ("star", "circle", "heart", "triangle", "moon", "diamond")


def shape(kind, n=40):
    """A shape's outline about 0, 0, within 1 of it; y grows toward its foot."""
    a = np.arange(n) * math.tau / n
    if kind == "star":
        a = -math.pi / 2 + np.arange(10) * math.pi / 5
        r = np.where(np.arange(10) % 2, 0.50, 1.0)
        return np.stack([r * np.cos(a), r * np.sin(a)], -1)
    if kind == "circle":
        return 0.82 * np.stack([np.cos(a), np.sin(a)], -1)
    if kind == "heart":
        x, y = 16 * np.sin(a) ** 3, 13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a)
        return np.stack([x, -y - 2], -1)[::-1] / 17
    if kind == "triangle":
        return np.array([(0, -0.92), (0.92, 0.70), (-0.92, 0.70)])
    if kind == "diamond":
        return np.array([(0, -1), (0.72, 0), (0, 1), (-0.72, 0)])
    # A moon: its back a big arc, its hollow a smaller one between the same tips.
    b = np.linspace(0.30 * math.pi, 1.70 * math.pi, n // 2)
    tips = 0.88 * math.sin(0.30 * math.pi)
    tip_x = 0.88 * math.cos(0.30 * math.pi)
    hollow = math.hypot(tip_x - 0.42, tips)
    c = np.linspace(math.atan2(-tips, tip_x - 0.42) + math.tau, math.atan2(tips, tip_x - 0.42), n // 2)[1:-1]
    return np.concatenate([0.88 * np.stack([np.cos(b), np.sin(b)], -1), np.stack([0.42 + hollow * np.cos(c), hollow * np.sin(c)], -1)])


def put(kind, x, y, r, squash=SQUASH, turn=0.0):
    """A shape lying on the floor."""
    p = shape(kind)
    c, s = math.cos(turn), math.sin(turn)
    return np.stack([x + r * (p[:, 0] * c - p[:, 1] * s), y + r * squash * (p[:, 0] * s + p[:, 1] * c)], -1)


def points(ring, up):
    """A ring of spots on the floor, all `up` px over it, in Blender units."""
    return list(np.stack(place(ring[:, 0], ring[:, 1], np.full(len(ring), up)), -1))


def clockwise(ring):
    x, y = ring[:, 0], ring[:, 1]
    area = (x * np.roll(y, -1) - np.roll(x, -1) * y).sum()
    return ring if area > 0 else ring[::-1]


def inset(ring, by):
    """The outline drawn in by so many px (out, where less than 0)."""
    flat = clockwise(ring) / (1, SQUASH)
    before, after = flat - np.roll(flat, 1, 0), np.roll(flat, -1, 0) - flat
    unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=1, keepdims=True), 1e-6)
    inward = lambda v: np.stack([-v[:, 1], v[:, 0]], -1)
    a, b = inward(unit(before)), inward(unit(after))
    mid = unit(a + b)
    return (flat + mid * by / np.clip((mid * a).sum(1, keepdims=True), 0.45, 1)) * (1, SQUASH)


def patch(s, ring, low, thick=1.8, soft=2.4):
    """A piece of felt from `low` up: its edge rolls over softly, or is cut
    sharp where `soft` is 0 (a heart's notch and a moon's horns are too narrow
    to roll)."""
    ring = clockwise(ring)
    rows = [(0.0, -SUNK / thick), (0.0, 0.0), (0.12 * soft, 0.55), (0.45 * soft, 0.88), (soft, 1.0)]
    if not soft:
        rows = [(0.0, -SUNK / thick), (0.0, 1.0)]
    n, at = len(ring), []
    for by, up in rows:
        edge = inset(ring, by)
        at += points(edge, low + thick * up)
    faces = [(j * n + (i + 1) % n, j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n) for j in range(len(rows) - 1) for i in range(n)]
    s.add(at, faces, True)
    top = (len(rows) - 1) * n
    return s.add(at[top:], [tuple(range(n - 1, -1, -1))])


def along(line, closed=False):
    """A line's points and how far along it each lies, on the floor."""
    p = np.concatenate([line, line[:1]]) if closed else np.asarray(line, float)
    far = np.concatenate([[0], np.cumsum(np.hypot(*(np.diff(p, axis=0) / (1, SQUASH)).T))])
    return p, far


def stitches(s, line, up, closed=False, long=7.0, gap=5.0, r=0.9):
    """Running stitch: short threads that dip into the cloth at both ends."""
    p, far = along(line, closed)
    count = max(1, round(far[-1] / (long + gap)))
    step = far[-1] / count
    at = lambda d: [np.interp(d, far, p[:, k]) for k in (0, 1)]
    for k in range(count):
        a = k * step + gap / 2
        thread = []
        for u, lift in ((0, -0.5), (0.15, 0.35), (0.5, 0.6), (0.85, 0.35), (1, -0.5)):
            x, y = at(a + u * (step - gap))
            thread.append(tuple(float(v) for v in place(x, y, up + lift * r)))
        s.tube(thread, [r * 0.006, r * 0.01, r * 0.01, r * 0.01, r * 0.006], 5)
    return s


def strip(line, wide, closed=False):
    """Both edges of a band `wide` px across on the floor."""
    p = np.asarray(line, float) / (1, SQUASH)
    way = np.roll(p, -1, 0) - np.roll(p, 1, 0) if closed else np.gradient(p, axis=0)
    way /= np.linalg.norm(way, axis=1, keepdims=True)
    side = np.stack([-way[:, 1], way[:, 0]], -1) * wide / 2
    return (p + side) * (1, SQUASH), (p - side) * (1, SQUASH)


def band(s, line, wide, low, thick=1.8, soft=2.0, closed=False):
    """A strip of felt along a line, its two long edges rolled over."""
    rows = [(1, -SUNK / thick), (1, 0), (1 - 0.3 * soft / wide, 0.6), (1 - 2 * soft / wide, 1.0)]
    rows = rows + [(-k, up) for k, up in rows[::-1]]
    n, at = len(line), []
    for k, up in rows:
        edge = strip(line, wide * abs(k), closed)[0 if k > 0 else 1]
        at += points(edge, low + thick * up)
    last = n if closed else n - 1
    faces = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(last)]
    return s.add(at, faces, True)
