"""A soft curve through a few points."""
import math

import numpy as np


def through(points, steps=8):
    """Catmull-Rom: it passes every point, `steps` places between two."""
    line = [np.array(p, float) for p in points]
    out = []
    for i in range(len(line) - 1):
        a, b, c, d = line[max(i - 1, 0)], line[i], line[i + 1], line[min(i + 2, len(line) - 1)]
        for t in np.linspace(0, 1, steps, endpoint=False):
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [tuple(line[-1])]


def cane(s, path, r, up, n=8):
    """A rod of one thickness along a path that bends round on itself (a
    basket's hoop, its handle). The kit's tube() turns over where a path runs
    straight away from us and pinches there; this one keeps `up`, a direction
    the path never takes."""
    line, up = [np.array(p, float) for p in path], np.array(up, float)
    last, closed, rows = len(line) - 1, np.allclose(line[0], line[-1]), []
    for i, p in enumerate(line):
        before, after = (line[i - 1] if i else line[-2 if closed else 0]), (line[i + 1] if i < last else line[1 if closed else -1])
        way = after - before
        side = np.cross(way, up)
        side /= np.linalg.norm(side)
        top = np.cross(side, way / np.linalg.norm(way))
        rows.append([tuple(p + r * (side * math.cos(a) + top * math.sin(a))) for a in np.linspace(0, math.tau, n + 1)])
    return s.sheet(rows)
