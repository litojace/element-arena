"""The yard's floor, one big flagstone to each tile of Inkpurr's board, with a
spray of bamboo washed into it in old ink; raked gravel, moss and a pond beyond."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P
from . import plan

F = np.float32
SQUASH = 0.65


def noise(x, y, wide, seed, octaves=4):
    return wn.at(x, y / SQUASH, wide, 2300 + seed, octaves)


def roll(i, j, k):
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def leaf(x, y, at, turn, long, wide):
    """One stroke of the brush: fat in its middle, a point at both ends."""
    dx, dy = x - at[0], y - at[1]
    u = (dx * np.cos(turn) + dy * np.sin(turn)) / long
    v = -dx * np.sin(turn) + dy * np.cos(turn)
    half = wide * np.sin(np.pi * np.clip(u, 0, 1)) ** 0.8 * (1 - 0.35 * u)
    return smooth(1.0, -1.5, np.abs(v) - half) * (u > 0) * (u < 1)


def spray():
    """Two branches of bamboo, one from each side wall, and their leaves:
    strokes as (start, turn, long, wide). They lie in the free strip between the
    upper and the lower lanterns, out of the widest light (185 px) of all four,
    of the spots he stands on and of the middle, where warnings are drawn."""
    r = np.random.default_rng(12)
    strokes = []
    for x, y, toward in ((16, 476, 0.0), (1584, 424, np.pi)):
        way = toward - 0.10
        for k in range(4):
            strokes.append(((x, y), way, 112, 4.6))
            x, y = x + 116 * np.cos(way), y + 116 * np.sin(way)
            # Long leaves by the wall, short ones where the lanterns' light is near.
            long = (96, 62, 48, 44)[k]
            for turn in (-0.75, 0.35, 0.80):
                strokes.append(((x, y), way + turn + r.uniform(-0.1, 0.1), long * r.uniform(0.85, 1.05), 0.085 * long))
            way += 0.07
    return strokes


def washed(x, y):
    """How much old ink lies on each spot, 0 to 1."""
    much = np.zeros(np.shape(x), F)
    for stroke in spray():
        much = np.maximum(much, leaf(x, y, *stroke))
    # A dry brush: streaked, and worn by all who walked here.
    return much * (0.45 + 0.55 * smooth(0.34, 0.60, noise(x, y, 46, 9)))


def floor(x, y):
    w, h = plan.TILE
    i, j = np.floor(x / w), np.floor(y / h)
    a, b = x - i * w, y - j * h
    wander = 3.2 * (noise(x, y, 60, 1) - 0.5)
    edge = np.minimum(np.minimum(a, w - a), np.minimum(b, h - b)) + wander
    # Some stones broke once, and were laid again as two.
    cut = roll(i, j, 3)
    line = np.where(cut < 0.5, a - w * (0.38 + 0.5 * cut), b - h * (0.1 + 0.5 * cut)) + 2.5 * wander
    seam = smooth(2.0, 0.6, np.abs(line)) * (roll(i, j, 4) < 0.55)
    half = (line > 0) * (roll(i, j, 4) < 0.55)
    pick = (roll(i + 0.5 * half, j, 1) * len(P.SLATE)).astype(int).clip(0, len(P.SLATE) - 1)
    colour = np.stack([rgb(c) for c in P.SLATE]).astype(F)[pick]
    broad, mid, fine = noise(x, y, 300, 2), noise(x, y, 70, 5), noise(x, y, 14, 6)
    # Split slate: thin layers that step across the stone.
    way = roll(i, j, 2) * np.pi
    layer = np.sin((a * np.cos(way) + b * np.sin(way)) / 21 + 9 * mid)
    colour = colour * (1 + 0.10 * (broad - 0.5) + 0.07 * (mid - 0.5) + 0.06 * (fine - 0.5) + 0.016 * layer)[..., None]
    colour = mix(colour, rgb(P.WASH), 0.34 * washed(x, y))
    colour = mix(colour, rgb(P.SLATE_LIT), 0.30 * smooth(9, 4.5, edge) * smooth(2.5, 4.5, edge))
    joint = smooth(4.2, 2.4, edge)
    colour = mix(colour, rgb(P.JOINT), np.maximum(0.80 * joint, 0.42 * seam))
    # Moss in the joints by the walls, none where people fight.
    near = np.minimum(np.minimum(x, 1600 - x), np.minimum(y, 900 - y))
    colour = mix(colour, rgb(P.MOSS), 0.75 * joint * smooth(150, 20, near) * smooth(0.42, 0.6, mid))
    up = 0.9 * layer * 0.3 + 1.2 * (mid - 0.5) - 2.6 * joint - 1.2 * seam
    return colour, up


def out_of(x, y, spots, seed):
    """How far out of the nearest of these rounds each spot lies: 1 on its rim."""
    rim = 0.30 * (noise(x, y, 90, seed) - 0.5)
    return np.minimum.reduce([np.hypot((x - cx) / a, (y - cy) / b) + rim for cx, cy, a, b in spots])


def garden(x, y):
    """Gravel raked in long lines that bend round the islands."""
    moss, pond = out_of(x, y, plan.ISLANDS, 20), out_of(x, y, (plan.POND,), 21)
    near = np.minimum(moss, pond)
    straight = (y / SQUASH + 26 * (noise(x, y, 300, 22) - 0.5)) / 15
    rake = 0.5 + 0.5 * np.sin(2 * np.pi * np.where(near < 1.55, near * 7.5, straight))
    fine, mid = noise(x, y, 9, 23), noise(x, y, 120, 24)
    colour = mix(rgb(P.GRAVEL_LOW), rgb(P.GRAVEL), smooth(0.05, 0.55, rake))
    colour = mix(colour, rgb(P.GRAVEL_LIT), 0.55 * smooth(0.6, 1.0, rake)) * (0.90 + 0.14 * fine + 0.10 * mid)[..., None]
    up = 2.2 * rake
    green = mix(rgb(P.MOSS), rgb(P.MOSS_LIT), smooth(0.35, 0.68, noise(x, y, 40, 25))) * (0.88 + 0.24 * fine)[..., None]
    on = smooth(1.03, 0.98, moss)
    colour, up = mix(colour, green, on), up + (20 * smooth(1.0, 0.25, moss) + 3 * fine - up) * on
    bank = smooth(1.20, 1.06, pond)
    colour = mix(colour, rgb(P.EARTH), 0.75 * bank)
    wet = smooth(1.01, 0.97, pond)
    water = mix(rgb(P.POND_DEEP), rgb(P.POND), smooth(0.2, 0.95, pond))
    water = mix(water, rgb(P.POND_SKY), 0.55 * smooth(0.50, 0.64, noise(x * 0.3, y, 24, 26)))
    return mix(colour, water, wet), up * (1 - wet) * (1 - bank) - 5 * wet


def lie(x, y, layout, dressed):
    colour, up = floor(x, y)
    wild, rough = garden(x, y)
    far = smooth(0, 8, np.maximum.reduce([-x, x - 1600, -y, y - plan.CURB["back"]]))
    return (up + (rough - up) * far).astype(F), mix(colour, wild, far).astype(F)
