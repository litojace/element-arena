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


def split(r, left, right, avoid=()):
    """Where slabs of a hand's choosing end between two spots, none a sliver
    and none right under a joint in `avoid`."""
    w = plan.TILE[0]
    while True:
        ends = [left]
        while right - ends[-1] > 1.45 * w:
            ends.append(ends[-1] + w * r.uniform(0.72, 1.5))
        last = right - ends[-1]
        if last < 0.5 * w and len(ends) > 1:
            continue
        inner = np.array(ends[1:])
        if not len(avoid) or not len(inner) or np.abs(inner[:, None] - np.array(avoid)).min() > 24:
            return ends + [right]


def laid():
    """The slabs (left, right, top, foot) as they were laid by hand: to each
    row of his board two courses of unlike depth, broken by a slab or two as
    deep as both."""
    r = np.random.default_rng(47)
    _, h = plan.TILE
    out, above = [], []
    for k, (share, tall) in enumerate(((0.60, (1080,)), (0.40, (310, 1270)), (0.55, (720,)), (0.42, (120, 980)), (0.58, (520, 1380)))):
        top, foot = k * h, (k + 1) * h
        mid, left = top + share * h, 0.0
        for x in (*tall, None):
            right = 1600.0 if x is None else float(x)
            if right > left:
                up = split(r, left, right, above)
                down = split(r, left, right, up[1:-1])
                out += [(a, b, top, mid) for a, b in zip(up, up[1:])]
                out += [(a, b, mid, foot) for a, b in zip(down, down[1:])]
            if x is not None:
                left = right + r.uniform(150, 185)
                out.append((right, left, top, foot))
        above = [a for a, _, _, b in out if b == foot and a > 0]
    return out


def slabs(x, y):
    """For each spot its slab's number, and how far in from the slab's edge it
    lies. No joint is dead straight, and the corners are worn round."""
    x = x + 7 * (noise(x, y, 150, 71) - 0.5) * smooth(0, 30, np.minimum(x, 1600 - x))
    y = y + 9 * (noise(x, y, 190, 72) - 0.5) * smooth(0, 30, np.minimum(y, 900 - y))
    number, edge, worn = np.zeros_like(x), np.full_like(x, -99), 9.0
    for n, (left, right, top, foot) in enumerate(laid()):
        a = np.minimum(x - left, right - x)
        b = np.minimum(y - top, foot - y)
        corner = worn - np.hypot(np.maximum(worn - a, 0), np.maximum(worn - b, 0))
        inside = np.where((a < worn) & (b < worn), corner, np.minimum(a, b))
        number = np.where(inside > edge, n, number)
        edge = np.maximum(edge, inside)
    return number, np.maximum(edge, 0)


def washes(x, y):
    """Ink that dried here long ago, near the walls: pale, with the darker rim
    a puddle leaves. None near a lantern's light or where he stands."""
    much = np.zeros(np.shape(x), F)
    for k, (cx, cy, a, b) in enumerate(plan.WASHES):
        out = np.hypot((x - cx) / a, (y - cy) / b) + 0.55 * (noise(x, y, 70, 60 + k) - 0.5)
        much = np.maximum(much, 0.55 * smooth(1.0, 0.82, out) + 0.45 * smooth(0.10, 0.02, np.abs(out - 0.95)))
    return much


def stroke(x, y):
    """One sweep of a big brush, long dry: split by its hairs, thin at the end."""
    s = plan.STROKE
    dx, dy = x - s["x"], (y - s["y"]) / SQUASH
    along = (np.degrees(np.arctan2(dy, dx)) % 360 - s["start"]) / (s["end"] - s["start"])
    off = np.hypot(dx, dy) - s["r"] + 8 * (noise(x, y, 90, 80) - 0.5)
    wide = s["wide"] * (1 - 0.65 * along.clip(0, 1))
    # Full where the brush came down; further on its hairs part and run dry.
    gaps = (0.5 + 0.5 * np.sin(off * 0.95 + 1.6 * noise(x, y, 120, 81))) * smooth(-0.1, 0.5, along)
    worn = smooth(0.42, 0.56, noise(x, y, 46, 82))  # feet have rubbed it through
    hairs = (1 - 0.9 * smooth(0.25, 0.6, gaps)) * worn
    return smooth(wide, wide - 4, np.abs(off)) * smooth(-0.02, 0.05, along) * smooth(1.02, 0.80, along) * hairs


def petals(x, y, colour):
    """Petals and leaves the wind left along the walls, each with its shade."""
    r, deep = np.random.default_rng(91), plan.PETALS["deep"]
    for k in range(plan.PETALS["many"]):
        t, d = r.uniform(0, 1), deep * r.uniform(0.08, 1) ** 1.5
        side = r.choice(4, p=(0.32, 0.27, 0.27, 0.14))  # front, left, right, back
        px, py = ((1600 * t, 900 - d), (d, 900 * t), (1600 - d, 900 * t), (1600 * t, d))[side]
        near = (np.abs(x - px) < 14) & (np.abs(y - py) < 14)
        if not near.any():
            continue
        turn, long = r.uniform(0, np.pi), r.uniform(4.2, 6.2)
        here = colour[near]
        for down, tone, much in ((1.8, P.JOINT, 0.35), (0, P.PETALS[k % 3], 0.62)):
            dx, dy = x[near] - px - down, (y[near] - py - down) / 0.8
            u, v = dx * np.cos(turn) + dy * np.sin(turn), dy * np.cos(turn) - dx * np.sin(turn)
            on = much * smooth(1.15, 0.85, np.hypot(u / long, v / (long * 0.55)))
            here = here + (rgb(tone) - here) * on[:, None]
        colour[near] = here
    return colour


def from_the_house(x, y, colour):
    """The hour: the lit paper warms the first course of slabs and is gone by
    the second, less before the dark gate; the side walls shade their foot."""
    gate = smooth(210, 60, np.abs(x - plan.GATE["x"]))
    warm = smooth(128, 6, y + 34 * (noise(x, y, 110, 73) - 0.5)) * (1 - 0.8 * gate)
    colour = mix(colour, rgb(P.LAMPLIGHT), 0.55 * warm)
    side = smooth(74, 4, np.minimum(x, 1600 - x)) * (1 - 0.6 * warm)
    return colour * (1 - side[..., None] * np.array([0.30, 0.26, 0.17], F))


def floor(x, y):
    number, edge = slabs(x, y)
    edge = edge + 2.4 * (noise(x, y, 46, 1) - 0.5)
    pick = (roll(number, 5, 1) * len(P.SLATE)).astype(int).clip(0, len(P.SLATE) - 1)
    colour = np.stack([rgb(c) for c in P.SLATE]).astype(F)[pick]
    broad, mid, fine = noise(x, y, 300, 2), noise(x, y, 70, 5), noise(x, y, 14, 6)
    # Split slate: thin layers that step across the stone.
    way = roll(number, 5, 2) * np.pi
    layer = np.sin((x * np.cos(way) + y * np.sin(way)) / 21 + 9 * mid)
    shade = 1 + 0.07 * (roll(number, 5, 7) - 0.5) + 0.12 * (broad - 0.5) + 0.09 * (mid - 0.5) + 0.07 * (fine - 0.5) + 0.018 * layer
    colour = mix(colour * shade[..., None], rgb(P.WASH), np.maximum(0.24 * washes(x, y), 0.20 * stroke(x, y)))
    colour = mix(colour, rgb(P.SLATE_LIT), 0.14 * smooth(7, 3.5, edge) * smooth(2.5, 4.5, edge))
    joint = smooth(2.9, 1.2, edge)
    colour = mix(colour, rgb(P.JOINT), 0.40 * joint)
    # Moss in the joints by the walls, none where people fight.
    near = np.minimum(np.minimum(x, 1600 - x), np.minimum(y, 900 - y))
    colour = mix(colour, rgb(P.JOINT_MOSS), 0.95 * smooth(11.0, 3.5, edge) * smooth(165, 60, near) * smooth(0.36, 0.50, mid))
    colour = petals(x, y, colour.astype(F))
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
