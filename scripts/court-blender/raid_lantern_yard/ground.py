"""The yard's floor: swept slabs laid by hand, the light of the house on the first
of them, old ink dried in by the walls; raked gravel, moss and a pond beyond."""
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


def laid():
    """The slabs as they were laid by hand: two courses to each row of his
    board, so that every second joint is one of the board's; in each course the
    slabs' ends, no joint right under the one above."""
    r = np.random.default_rng(31)
    w, h = plan.TILE
    rows = [0.0]
    for k in range(900 // h):
        rows += [k * h + h * (0.36 if k % 2 else 0.63), (k + 1.0) * h]
    ends, last = [], np.array([])
    for _ in rows[1:]:
        while True:
            line = np.cumsum(r.uniform(0.85, 1.75, 12) * w) - w * r.uniform(0.1, 1.0)
            line = line[(line > 60) & (line < 1540)]
            if not last.size or np.abs(line[:, None] - last).min() > 26:
                break
        ends.append(np.concatenate([[0.0], line, [1600.0]]))
        last = line
    return np.array(rows), ends


def slabs(x, y):
    """For each spot its slab's number, how far in from its edge it lies, with
    the corners worn round, and how far the course's own joint is."""
    rows, ends = laid()
    row = np.clip(np.searchsorted(rows, y, side="right") - 1, 0, len(ends) - 1)
    left, right, number = np.zeros_like(x), np.zeros_like(x), np.zeros_like(x)
    for k, line in enumerate(ends):
        on = row == k
        n = np.clip(np.searchsorted(line, x[on], side="right") - 1, 0, len(line) - 2)
        left[on], right[on], number[on] = line[n], line[n + 1], n
    a = np.minimum(x - left, right - x)
    b = np.minimum(y - rows[row], rows[row + 1] - y)
    worn = 9.0
    corner = worn - np.hypot(np.maximum(worn - a, 0), np.maximum(worn - b, 0))
    return row, number, np.where((a < worn) & (b < worn), corner, np.minimum(a, b))


def washes(x, y):
    """Ink that dried here long ago, near the walls: pale, with the darker rim
    a puddle leaves. None near a lantern's light or where he stands."""
    much = np.zeros(np.shape(x), F)
    for k, (cx, cy, a, b) in enumerate(plan.WASHES):
        out = np.hypot((x - cx) / a, (y - cy) / b) + 0.55 * (noise(x, y, 70, 60 + k) - 0.5)
        much = np.maximum(much, 0.55 * smooth(1.0, 0.82, out) + 0.45 * smooth(0.10, 0.02, np.abs(out - 0.95)))
    return much


def from_the_house(x, y, colour):
    """The hour: the lit paper warms the first course of slabs and is gone by
    the second, less before the dark gate; the side walls shade their foot."""
    gate = smooth(150, 70, np.abs(x - plan.GATE["x"]))
    warm = smooth(118, 0, y) * (1 - 0.8 * gate)
    colour = colour * (1 + warm[..., None] * np.array([0.50, 0.22, 0.02], F))
    side = smooth(74, 4, np.minimum(x, 1600 - x)) * (1 - 0.6 * warm)
    return colour * (1 - side[..., None] * np.array([0.30, 0.26, 0.17], F))


def floor(x, y):
    row, number, edge = slabs(x, y)
    edge = edge + 3.4 * (noise(x, y, 46, 1) - 0.5)
    pick = (roll(number, row, 1) * len(P.SLATE)).astype(int).clip(0, len(P.SLATE) - 1)
    colour = np.stack([rgb(c) for c in P.SLATE]).astype(F)[pick]
    broad, mid, fine = noise(x, y, 300, 2), noise(x, y, 70, 5), noise(x, y, 14, 6)
    # Split slate: thin layers that step across the stone.
    way = roll(number, row, 2) * np.pi
    layer = np.sin((x * np.cos(way) + y * np.sin(way)) / 21 + 9 * mid)
    shade = 1 + 0.07 * (roll(number, row, 7) - 0.5) + 0.12 * (broad - 0.5) + 0.09 * (mid - 0.5) + 0.07 * (fine - 0.5) + 0.018 * layer
    colour = mix(colour * shade[..., None], rgb(P.WASH), 0.20 * washes(x, y))
    colour = mix(colour, rgb(P.SLATE_LIT), 0.14 * smooth(7, 3.5, edge) * smooth(2.5, 4.5, edge))
    joint = smooth(2.9, 1.2, edge)
    colour = mix(colour, rgb(P.JOINT), 0.40 * joint)
    # Moss in the joints by the walls, none where people fight.
    near = np.minimum(np.minimum(x, 1600 - x), np.minimum(y, 900 - y))
    colour = mix(colour, rgb(P.MOSS), 0.60 * smooth(6.5, 2.5, edge) * smooth(105, 15, near) * smooth(0.44, 0.58, mid))
    return from_the_house(x, y, colour), 0.27 * layer + 1.2 * (mid - 0.5) - 1.7 * joint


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
