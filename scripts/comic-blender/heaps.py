"""The shape of a fair weather cloud for fog.stand: puffs heaped on one level
foot, as a map of how far they swell toward us. (trails_end/cumulus.py on the
story's branch draws its clouds the same way; one of the two goes when the
branches meet.)"""
import math
import random

import numpy as np

SIDE = 768      # a map's pixels
ROOMY = 1.5     # a map's side, in widths of its cloud
FOOT = 0.30     # how far up its map a cloud's foot lies
STEEP = 1.3     # how soon it swells above its level foot


def puffs(seed, wide, many, flat):
    """Great ones in the middle, small ones to both ends, every foot level:
    each across, up and its radius."""
    r = random.Random(seed)
    feet = [(-1 + 2 * (k + 0.5) / 9, 0.0) for k in range(9)]
    heap = [(r.gauss(0, 0.36), r.uniform(0.2, 1.0)) for _ in range(many)]
    lean = r.uniform(-0.25, 0.25)  # its top stands a little to one side
    for u, up in feet + heap:
        u = max(-0.92, min(0.92, u))
        body = math.cos((u - lean * (1 - abs(u))) * math.pi / 2) ** 0.8
        q = (0.045 + 0.085 * body) * wide * r.uniform(0.85, 1.15)
        yield u * wide * 0.46, q * 0.7 + up * body * 0.27 * flat * wide, q


def swelling(heap, side, seed):
    """How far it swells toward us at each point of its map, and below nothing
    outside it, so that the fog ends there; its foot is cut nearly level."""
    at = (np.arange(SIDE, dtype=np.float32) + 0.5) / SIDE * side
    out = np.full((SIDE, SIDE), -side, np.float32)
    for x, up, q in heap:
        d = np.hypot(at[None] - side / 2 - x, at[:, None] - side * FOOT - up)
        out = np.maximum(out, np.where(d < q, np.sqrt(np.maximum(q * q - d * d, 0)), q - d))
    level = np.interp(at, np.linspace(0, side, 9), np.random.default_rng(seed).uniform(-0.012, 0.012, 9)) * side
    return np.minimum(out, (at[:, None] - side * FOOT - level[None]) * STEEP)
