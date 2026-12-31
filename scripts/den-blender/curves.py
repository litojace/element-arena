"""A soft curve through a few points."""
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
