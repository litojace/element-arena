"""The platform people fight on: rings of cut stone round a seal, a pale border
with brass where it turns, bigger slabs and a coping outside."""
from collections.abc import Callable
from dataclasses import dataclass

import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from .palette import Palette
from .runes import runes

F = np.float32
SQUASH = 0.65
MIDDLE = 800, 450
SEAL, SEAT = 128, 168       # the disc with the floor's number, the rune ring round it
RINGS = 96                  # how wide a ring of paving is
INSET, CUT = 66, (226, 108) # the border: how far in it runs, and what its corners cut off
BORDER = 8                  # half as wide as it is
RIM = 26
BIG = 168                   # a slab outside the border


@dataclass(frozen=True)
class Floor:
    """A zone's own platform: its colors, its light, and what is let into it."""
    p: Palette
    # As bright as before the remake on every ring of the paving, the corners a
    # little out of it (px from the middle; how bright).
    light: tuple
    # How much of each color the light has.
    warmth: tuple = (1, 1, 1)
    # What runs through the stone: inlay(x, y, colour) gives the color with it.
    inlay: Callable = lambda x, y, colour: colour
    # How much of its own color a joint has: 1 on a floor cut crisply.
    joint: float = 0.78


def noise(x, y, wide, seed, octaves=4):
    return wn.at(x, y / SQUASH, wide, 1300 + seed, octaves)


def roll(i, j, k):
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def to_border(x, y):
    """How far inside the border each point lies (px), its corners cut."""
    a, b = 800 - INSET - np.abs(x - 800), (450 - INSET * 0.8 - np.abs(y - 450)) / SQUASH
    long, high = CUT[0], CUT[1] / SQUASH
    slant = (a * high + b * long - long * high) / np.hypot(long, high)
    return np.minimum(np.minimum(a, b), slant)


def course(p, edge, colour, tone, warm, fine, light, dark):
    """A cut stone: its own tone, worn at its rim, a joint round it. `edge`: px to its nearest side."""
    colour = mix(colour, rgb(light), 0.75 * smooth(0.58, 1, tone))
    colour = mix(colour, rgb(dark), 0.65 * smooth(0.36, 0, tone))
    colour = mix(colour, rgb(p.slab_warm), 0.6 * smooth(0.5, 1, warm))
    gap = smooth(2.6, 0.9, edge + fine * 0.35)
    lip = smooth(1.8, 3.0, edge + fine * 0.3) * smooth(7.0, 3.2, edge + fine * 0.3)
    return mix(colour, rgb(p.lip), lip * 0.26), gap


def round_seal(x, y):
    """How far from the seal's middle each point lies (px), and which way (of a turn)."""
    dx, dy = x - MIDDLE[0], (y - MIDDLE[1]) / SQUASH
    return np.hypot(dx, dy), np.mod(np.arctan2(dy, dx) / (2 * np.pi), 1)


def stone_at(rho, turn):
    """Which stone of the paving each point lies on, its ring and its place in
    it; how far into each of them (1: a whole one), and how many its ring has."""
    u = (rho - SEAT) / RINGS
    k = np.floor(u)
    many = np.maximum(8, np.round((SEAT + (k + 0.5) * RINGS) * 2 * np.pi / 150))
    v = turn * many + roll(k, 0, 1)
    j = np.floor(v)
    return k, np.where(j >= many, j - many, j), u, v, many


def rings(p, x, y, rho, turn, fine):
    """The paving round the seal: each ring cut into stones of much the same length."""
    k, j, u, v, many = stone_at(rho, turn)
    here = np.maximum(rho, 1) * 2 * np.pi / many
    along = (v - np.floor(v)) * here
    edge = np.minimum(np.minimum((u - k) * RINGS, (k + 1 - u) * RINGS), np.minimum(along, here - along))
    return course(p, edge, rgb(p.slab) * np.ones((*x.shape, 1), F), roll(k, j, 2), roll(k, j, 3), fine, p.slab_lit, p.slab_dark)


def outer(p, x, y, fine):
    """The bigger slabs outside the border, in courses that break joint."""
    b = (y - 450) / SQUASH / 104
    j = np.floor(b)
    a = (x - 800) / BIG + 0.5 * np.mod(j, 2)
    i = np.floor(a)
    edge = np.minimum(np.minimum(a - i, i + 1 - a) * BIG, np.minimum(b - j, j + 1 - b) * 104)
    return course(p, edge, rgb(p.outer) * np.ones((*x.shape, 1), F), roll(i, j, 5), roll(i, j, 6), fine, p.outer_lit, p.slab_dark)


def trim(p, along, off, half, fine, long=118):
    """A band of pale stone: how far along it, how far off its middle. (color, gap)"""
    k = np.floor(along / long)
    edge = np.minimum(half - np.abs(off), np.minimum(along - k * long, (k + 1) * long - along))
    tone = roll(k, 3, 7)[..., None]
    colour = rgb(p.trim) * (0.95 + 0.10 * tone)
    lip = smooth(1.6, 2.6, edge + fine * 0.2) * smooth(6, 3, edge + fine * 0.2)
    return mix(colour, rgb(p.trim_lit), lip * 0.6), smooth(1.9, 0.6, edge + fine * 0.2)


def lay(under, gap, over, over_gap, body):
    return mix(under, over, body), gap * (1 - body) + over_gap * body


def seal(p, x, y, rho, turn, colour, gap, up, fine):
    """The disc the floor's number stands on, sunk a little, and its ring of runes."""
    disc = mix(rgb(p.disc), rgb(p.disc_lit), 0.6 * smooth(0.35, 0.65, noise(x, y, 120, 21)))
    colour = mix(colour, disc, smooth(SEAL + 1, SEAL - 1, rho))
    seat = mix(rgb(p.seat), rgb(p.seat_lit), smooth(0.35, 0.65, noise(x, y, 40, 22)))
    band = smooth(SEAL - 1, SEAL + 1, rho) * smooth(SEAT + 1, SEAT - 1, rho)
    colour = mix(colour, seat, band)
    gap = gap * smooth(SEAT - 1, SEAT + 1, rho)
    for r, wide in ((SEAL, 1.5), (SEAT, 1.9), (78, 1.0)):
        line = smooth(wide + 0.9, wide - 0.4, np.abs(rho - r) + fine * 0.15)
        gap = np.maximum(gap, line * (0.9 if r > 100 else 0.45))
        colour = mix(colour, rgb(p.lip), 0.35 * smooth(wide + 4.4, wide + 1.6, np.abs(rho - r - 3)) * (1 - line))
    cut = runes(rho, turn, (SEAL + SEAT) / 2)
    return mix(colour, rgb(p.rune), cut * 0.88), gap, up - 1.2 * band


def edge_of(x, y):
    """How far in from the platform's own edge (px of ground)."""
    return np.minimum(np.minimum(x, 1600 - x), np.minimum(y, 900 - y) / SQUASH)


def coping(p, x, y, colour, gap, fine):
    """The pale stones along the platform's edge."""
    sides = np.minimum(x, 1600 - x) < np.minimum(y, 900 - y) / SQUASH
    band, half = edge_of(x, y), RIM / 2
    along = np.where(sides, y / SQUASH, x)
    stone, own = trim(p, along, band - half, half, fine, 132)
    return lay(colour, gap, stone, own, smooth(RIM + 0.8, RIM - 0.8, band))


def studs(p, x, y, colour, up):
    """A brass boss where the border turns."""
    w, h = 800 - INSET, 450 - INSET * 0.8
    for a, b in ((w - CUT[0], h), (w, h - CUT[1])):
        for sx in (-1, 1):
            for sy in (-1, 1):
                r = np.hypot(x - 800 - sx * a, (y - 450 - sy * b) / SQUASH)
                dome = smooth(12.5, 11, r)
                colour = mix(colour, rgb(p.joint), smooth(16, 13, r) * 0.6)
                colour, up = mix(colour, rgb(p.stud), dome), np.where(r < 12, 4.5 * np.sqrt(np.clip(1 - (r / 12) ** 2, 0, 1)), up)
    return colour, up


def worn(floor, x, y, rho, colour):
    """Years on it: paler where people walk, from the stairs to the seal and
    round it."""
    broad, mid = noise(x, y, 430, 11), noise(x, y, 95, 12)
    colour = colour * (0.955 + 0.09 * smooth(0.25, 0.75, broad * 0.7 + mid * 0.3))[..., None]
    colour = colour * np.interp(rho, *floor.light).astype(F)[..., None] * np.array(floor.warmth, F)
    walk = np.maximum(np.exp(-((rho - 262) / 74) ** 2), smooth(120, 40, np.abs(y - 455) / SQUASH + (mid - 0.5) * 60) * smooth(640, 540, x))
    colour = mix(colour, rgb(floor.p.sand), 0.16 * walk * smooth(0.3, 0.7, mid))
    return colour


def platform(floor, x, y):
    """Its color, and how high each point lies."""
    p = floor.p
    rho, turn = round_seal(x, y)
    fine = (noise(x, y, 9, 1, 3) - 0.5) * 2.6 + (noise(x, y, 34, 2, 2) - 0.5) * 1.6
    colour, gap = rings(p, x, y, rho, turn, fine)
    inside = to_border(x, y)
    beyond, joint = outer(p, x, y, fine)
    colour, gap = lay(colour, gap, beyond, joint, smooth(0.8, -0.8, inside))
    stone, own = trim(p, np.where(np.abs(y - 450) * 1.6 > np.abs(x - 800), x, y / SQUASH), inside, BORDER, fine, 156)
    colour, gap = lay(colour, gap, stone, own, smooth(BORDER + 1, BORDER - 1, np.abs(inside)))
    up = np.zeros(x.shape, F)
    colour, gap, up = seal(p, x, y, rho, turn, colour, gap, up, fine)
    colour, gap = coping(p, x, y, colour, gap, fine)
    colour = mix(floor.inlay(x, y, worn(floor, x, y, rho, colour)), rgb(p.joint), gap * floor.joint)
    return studs(p, x, y, colour, up - 1.2 * gap)


BELOW = -560   # how low the land under a tower's clouds lies (drawn px)


def over_land(floor, deep):
    """A court's `lie`: the platform, and far under it the land the clouds hide, in
    its two colors."""
    def lie(x, y, layout, dressed):
        colour, up = platform(floor, np.clip(x, 0, 1600), np.clip(y, 0, 900))
        # A little past its edge, so that the last row of the floor's picture is stone.
        on = edge_of(x, y) >= -4
        low = mix(rgb(deep[0]), rgb(deep[1]), smooth(0.35, 0.65, noise(x, y, 700, 31, 3)))
        return np.where(on, up, BELOW).astype(F), np.where(on[..., None], colour * (0.975 + 0.05 * noise(x, y, 24, 14)[..., None]), low).astype(F)
    return lie
