"""Clipped leaves over a block or a ball, as the maze's (maze_lane/hedges.py)."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape, hue
from maze_lane.hedges import leaves

CLIPPED = ("#74a884", "#88ba94", "#a8cfa2")  # nearer to one another than the lane's, so that a shape cut in them reads


def coat(name, places, facings, long, seed, stray=0.42, tones=CLIPPED):
    leaves(name, places, facings, np.full(len(places), long), seed, loose=(-0.30 * long, 0.22 * long), stray=stray, tones=tones)


DARK = "#16302e"  # the inside of a hedge


def over_faces(name, faces, long, seed, thick=1.0, **look):
    """Leaves over flat faces: each (corner, along, up, which way it faces).
    `look` is `coat`'s: how much the leaves stray, their greens."""
    r = np.random.default_rng(seed)
    places, facings = [], []
    for corner, along, up, out in faces:
        along, up = np.array(along), np.array(up)
        area = np.linalg.norm(np.cross(along, up))
        n = int(area / (long * long * 0.11) * thick)
        places.append(np.array(corner) + r.uniform(0, 1, (n, 1)) * along + r.uniform(0, 1, (n, 1)) * up)
        facings.append(np.tile(np.array(out, float), (n, 1)))
    places, facings = np.concatenate(places), np.concatenate(facings)
    coat(name, places, facings, long, seed, **look)


def over_balls(name, balls, long, seed, bare=None, thick=1.0):
    """Leaves over balls grown into one: each (x, y, z, radius). `bare(places)`
    says where the shears cut deeper: only the dark inside shows there."""
    r = np.random.default_rng(seed)
    core = Shape(name + "-dark").use(hue(DARK, worn=0, vary=0))
    places, facings = [], []
    for i, (x, y, z, q) in enumerate(balls):
        core.ball((x, y, z), q * 0.955, n=4)
        n = int(4 * math.pi * q * q / (long * long * 0.11) * thick)
        out = r.normal(0, 1, (n, 3))
        out /= np.linalg.norm(out, axis=1)[:, None]
        at = np.array((x, y, z)) + out * q
        keep = out[:, 1] < 0.35
        for j, (bx, by, bz, bq) in enumerate(balls):
            if j != i:
                keep &= np.linalg.norm(at - (bx, by, bz), axis=1) > bq * 0.99
        places.append(at[keep])
        facings.append(out[keep])
    places, facings = np.concatenate(places), np.concatenate(facings)
    if bare:
        keep = ~bare(places)
        places, facings = places[keep], facings[keep]
    coat(name, places, facings, long, seed)
    kit.stand(core.mesh(), (0, 0, 0), index=THING)


def fallen(name, x0, x1, y0, y1, many, long, seed, z=0.004):
    """Leaves lying on the ground."""
    r = np.random.default_rng(seed)
    at = np.stack([r.uniform(x0, x1, many), r.uniform(y0, y1, many), np.full(many, z)], 1)
    coat(name, at, np.tile((0.0, 0.0, 1.0), (many, 1)), long, seed)
