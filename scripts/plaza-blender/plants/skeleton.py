"""How a tree's branches grow: a trunk that leans and forks, a limb to each
part of the crown, and twigs that reach for the places where leaves will be,
each leaving the branch nearest to it."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np

SIDES = 7  # of a branch, as a solid


class Skeleton:
    """Points joined to the point they grew from (`parent`, -1 at the foot)."""

    def __init__(self):
        self.at, self.parent = [], []

    def add(self, point, parent):
        self.at.append(np.asarray(point, float))
        self.parent.append(parent)
        return len(self.at) - 1

    def path(self, start, points):
        """A branch through these points, from the point numbered `start`."""
        for p in points:
            start = self.add(p, start)
        return start

    def reach(self, r, target, step, sag, among):
        """A twig from the nearest of the points numbered from `among` on to
        `target`, a little bent."""
        at = np.array(self.at[among:])
        start = among + int(np.argmin(np.linalg.norm(at - target, axis=1)))
        way = target - self.at[start]
        n = max(2, int(np.linalg.norm(way) / step))
        bend = r.normal(0, 0.10, 3) * np.linalg.norm(way)
        k = np.arange(1, n + 1)[:, None] / n
        points = self.at[start] + way * k + bend * np.sin(math.pi * k) + np.array([0, 0, sag * np.linalg.norm(way)]) * np.sin(math.pi * k)
        return self.path(start, points)

    def thickness(self, twig, power=2.3):
        """Each point's branch is as thick as all it carries."""
        load = np.zeros(len(self.at))
        has = np.zeros(len(self.at), bool)
        for i in range(len(self.at) - 1, 0, -1):
            if not has[i]:
                load[i] = twig ** power
            load[self.parent[i]] += load[i]
            has[self.parent[i]] = True
        return load ** (1 / power)


def solid(name, bones, thick, material, most=1.0):
    """The branches as one mesh: a tapering length for each point and its
    parent, `most` units thick at the most."""
    at, parent = np.array(bones.at), np.array(bones.parent)
    child = np.nonzero(parent >= 0)[0]
    a, b = at[parent[child]], at[child]
    ra, rb = np.minimum(thick[parent[child]], most), np.minimum(thick[child], most)
    ra = np.minimum(ra, rb * 1.6)  # a twig leaves a bough at a twig's own thickness
    way = b - a
    way /= np.maximum(np.linalg.norm(way, axis=1), 1e-6)[:, None]
    side = np.cross(way, np.where(np.abs(way[:, 2:]) > 0.9, (1.0, 0, 0), (0, 0, 1.0)))
    side /= np.linalg.norm(side, axis=1)[:, None]
    other = np.cross(way, side)
    turn = np.arange(SIDES) * math.tau / SIDES
    ring = side[:, None] * np.cos(turn)[None, :, None] + other[:, None] * np.sin(turn)[None, :, None]
    points = np.concatenate([a[:, None] + ring * ra[:, None, None], b[:, None] + ring * rb[:, None, None]], 1).reshape(-1, 3)
    j = np.arange(SIDES)
    k = (j + 1) % SIDES
    one = np.stack([j, k, k + SIDES, j + SIDES], -1)
    faces = (np.arange(len(child))[:, None, None] * 2 * SIDES + one[None]).reshape(-1, 4)
    return kit.raw_mesh(name, points, faces, material)
