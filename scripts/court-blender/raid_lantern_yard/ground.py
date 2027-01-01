"""The yard's floor, one big swept flagstone to each tile of Inkpurr's board and
nothing drawn on it; raked gravel, moss and a pond beyond."""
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


def floor(x, y):
    w, h = plan.TILE
    i, j = np.floor(x / w), np.floor(y / h)
    a, b = x - i * w, y - j * h
    wander = 3.2 * (noise(x, y, 60, 1) - 0.5)
    edge = np.minimum(np.minimum(a, w - a), np.minimum(b, h - b)) + wander
    pick = (roll(i, j, 1) * len(P.SLATE)).astype(int).clip(0, len(P.SLATE) - 1)
    colour = np.stack([rgb(c) for c in P.SLATE]).astype(F)[pick]
    broad, mid, fine = noise(x, y, 300, 2), noise(x, y, 70, 5), noise(x, y, 14, 6)
    # Split slate: thin layers that step across the stone.
    way = roll(i, j, 2) * np.pi
    layer = np.sin((a * np.cos(way) + b * np.sin(way)) / 21 + 9 * mid)
    colour = colour * (1 + 0.10 * (broad - 0.5) + 0.07 * (mid - 0.5) + 0.06 * (fine - 0.5) + 0.016 * layer)[..., None]
    colour = mix(colour, rgb(P.SLATE_LIT), 0.30 * smooth(9, 4.5, edge) * smooth(2.5, 4.5, edge))
    joint = smooth(4.2, 2.4, edge)
    colour = mix(colour, rgb(P.JOINT), 0.52 * joint)
    # Moss in the joints by the walls, none where people fight.
    near = np.minimum(np.minimum(x, 1600 - x), np.minimum(y, 900 - y))
    colour = mix(colour, rgb(P.MOSS), 0.75 * joint * smooth(150, 20, near) * smooth(0.42, 0.6, mid))
    up = 0.9 * layer * 0.3 + 1.2 * (mid - 0.5) - 1.7 * joint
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
