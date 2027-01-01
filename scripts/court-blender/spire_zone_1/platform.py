"""The platform people fight on: rings of cut stone round a seal, eight pale
spokes out to a border of the same stone, bigger slabs and a coping outside."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P
from .runes import runes

F = np.float32
SQUASH = 0.65
MIDDLE = 800, 450
SEAL, SEAT = 128, 168       # the disc with the floor's number, the rune ring round it
RINGS = 96                  # how wide a ring of paving is
INSET, CUT = 66, (226, 108) # the border: how far in it runs, and what its corners cut off
BORDER, SPOKE = 8, 12       # half as wide as they are
QUIET = 0.4                 # how much of the trim's color a spoke has: people fight on it
RIM = 26
BIG = 168                   # a slab outside the border
BELOW = -560                # the land under the clouds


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


def to_spoke(x, y):
    """How far off the nearest of the eight spokes: from the seal to the border's corners."""
    dx, dy = np.abs(x - 800), np.abs(y - 450) / SQUASH
    w, h = 800 - INSET, (450 - INSET * 0.8) / SQUASH
    out = np.full(x.shape, 1e3, F)
    for ex, ey in ((w - CUT[0], h), (w, h - CUT[1] / SQUASH)):
        out = np.minimum(out, np.abs(dx * ey - dy * ex) / np.hypot(ex, ey))
    return out


def course(edge, colour, tone, warm, fine, light, dark):
    """A cut stone: its own tone, worn at its rim, a joint round it. `edge`: px to its nearest side."""
    colour = mix(colour, rgb(light), 0.75 * smooth(0.58, 1, tone))
    colour = mix(colour, rgb(dark), 0.65 * smooth(0.36, 0, tone))
    colour = mix(colour, rgb(P.SLAB_WARM), 0.6 * smooth(0.5, 1, warm))
    gap = smooth(2.6, 0.9, edge + fine * 0.35)
    lip = smooth(1.8, 3.0, edge + fine * 0.3) * smooth(7.0, 3.2, edge + fine * 0.3)
    return mix(colour, rgb(P.LIP), lip * 0.26), gap


def rings(x, y, rho, turn, fine):
    """The paving round the seal: each ring cut into stones of much the same length."""
    u = (rho - SEAT) / RINGS
    k = np.floor(u)
    many = np.maximum(8, np.round((SEAT + (k + 0.5) * RINGS) * 2 * np.pi / 150))
    v = turn * many + roll(k, 0, 1)
    j = np.floor(v)
    j = np.where(j >= many, j - many, j)
    here = np.maximum(rho, 1) * 2 * np.pi / many
    along = (v - np.floor(v)) * here
    edge = np.minimum(np.minimum((u - k) * RINGS, (k + 1 - u) * RINGS), np.minimum(along, here - along))
    return course(edge, rgb(P.SLAB) * np.ones((*x.shape, 1), F), roll(k, j, 2), roll(k, j, 3), fine, P.SLAB_LIT, P.SLAB_DARK)


def outer(x, y, fine):
    """The bigger slabs outside the border, in courses that break joint."""
    b = (y - 450) / SQUASH / 104
    j = np.floor(b)
    a = (x - 800) / BIG + 0.5 * np.mod(j, 2)
    i = np.floor(a)
    edge = np.minimum(np.minimum(a - i, i + 1 - a) * BIG, np.minimum(b - j, j + 1 - b) * 104)
    return course(edge, rgb(P.OUTER) * np.ones((*x.shape, 1), F), roll(i, j, 5), roll(i, j, 6), fine, P.OUTER_LIT, P.SLAB_DARK)


def trim(along, off, half, fine, long=118):
    """A band of pale stone: how far along it, how far off its middle. (color, gap)"""
    k = np.floor(along / long)
    edge = np.minimum(half - np.abs(off), np.minimum(along - k * long, (k + 1) * long - along))
    tone = roll(k, 3, 7)[..., None]
    colour = rgb(P.TRIM) * (0.95 + 0.10 * tone)
    lip = smooth(1.6, 2.6, edge + fine * 0.2) * smooth(6, 3, edge + fine * 0.2)
    return mix(colour, rgb(P.TRIM_LIT), lip * 0.6), smooth(1.9, 0.6, edge + fine * 0.2)


def lay(under, gap, over, over_gap, body):
    return mix(under, over, body), gap * (1 - body) + over_gap * body


def seal(x, y, rho, turn, colour, gap, up, fine):
    """The disc the floor's number stands on, sunk a little, and its ring of runes."""
    disc = mix(rgb(P.DISC), rgb(P.DISC_LIT), 0.6 * smooth(0.35, 0.65, noise(x, y, 120, 21)))
    colour = mix(colour, disc, smooth(SEAL + 1, SEAL - 1, rho))
    seat = mix(rgb(P.SEAT), rgb(P.SEAT_LIT), smooth(0.35, 0.65, noise(x, y, 40, 22)))
    band = smooth(SEAL - 1, SEAL + 1, rho) * smooth(SEAT + 1, SEAT - 1, rho)
    colour = mix(colour, seat, band)
    gap = gap * smooth(SEAT - 1, SEAT + 1, rho)
    for r, wide in ((SEAL, 1.5), (SEAT, 1.9), (78, 1.0)):
        line = smooth(wide + 0.9, wide - 0.4, np.abs(rho - r) + fine * 0.15)
        gap = np.maximum(gap, line * (0.9 if r > 100 else 0.45))
        colour = mix(colour, rgb(P.LIP), 0.35 * smooth(wide + 4.4, wide + 1.6, np.abs(rho - r - 3)) * (1 - line))
    cut = runes(rho, turn, (SEAL + SEAT) / 2)
    return mix(colour, rgb(P.RUNE), cut * 0.88), gap, up - 1.2 * band


def edge_of(x, y):
    """How far in from the platform's own edge (px of ground)."""
    return np.minimum(np.minimum(x, 1600 - x), np.minimum(y, 900 - y) / SQUASH)


def coping(x, y, colour, gap, fine):
    """The pale stones along the platform's edge."""
    sides = np.minimum(x, 1600 - x) < np.minimum(y, 900 - y) / SQUASH
    band, half = edge_of(x, y), RIM / 2
    along = np.where(sides, y / SQUASH, x)
    stone, own = trim(along, band - half, half, fine, 132)
    return lay(colour, gap, stone, own, smooth(RIM + 0.8, RIM - 0.8, band))


def studs(x, y, colour, up):
    """A brass boss where the border turns."""
    w, h = 800 - INSET, 450 - INSET * 0.8
    for a, b in ((w - CUT[0], h), (w, h - CUT[1])):
        for sx in (-1, 1):
            for sy in (-1, 1):
                r = np.hypot(x - 800 - sx * a, (y - 450 - sy * b) / SQUASH)
                dome = smooth(12.5, 11, r)
                colour = mix(colour, rgb(P.JOINT), smooth(16, 13, r) * 0.6)
                colour, up = mix(colour, rgb(P.STUD), dome), np.where(r < 12, 4.5 * np.sqrt(np.clip(1 - (r / 12) ** 2, 0, 1)), up)
    return colour, up


def worn(x, y, rho, colour):
    """Years on it: paler where people walk, from the stairs to the seal and
    round it."""
    broad, mid = noise(x, y, 430, 11), noise(x, y, 95, 12)
    colour = colour * (0.955 + 0.09 * smooth(0.25, 0.75, broad * 0.7 + mid * 0.3))[..., None]
    # The middle lies in the light, the corners a little out of it.
    far = smooth(120, 900, rho)[..., None]
    colour = colour * (1 - far) * np.array((1.125, 1.13, 1.05), F) + colour * far * np.array((0.805, 0.84, 0.88), F)
    walk = np.maximum(np.exp(-((rho - 262) / 74) ** 2), smooth(120, 40, np.abs(y - 455) / SQUASH + (mid - 0.5) * 60) * smooth(640, 540, x))
    colour = mix(colour, rgb(P.SAND), 0.16 * walk * smooth(0.3, 0.7, mid))
    return colour


# Fine gold in the stone: each vein a few px across its turns (x, y, how far
# each step goes). Few, and none where a fight starts.
VEINS = (
    ((262, 196), (300, 214), (316, 196), (352, 210)), ((1236, 150), (1270, 172), (1262, 190), (1302, 204)),
    ((1392, 520), (1360, 538), (1376, 560), (1340, 584)), ((232, 640), (270, 626), (284, 646), (322, 640)),
    ((640, 742), (668, 722), (700, 730), (716, 712)), ((1010, 700), (1042, 712), (1052, 694), (1086, 700)), ((606, 96), (640, 104), (650, 88), (684, 92)),
)


def veins(x, y, colour):
    """Gold that runs through a slab here and there, thinning out at its ends."""
    for path in VEINS:
        for k, ((ax, ay), (bx, by)) in enumerate(zip(path, path[1:])):
            dx, dy = bx - ax, (by - ay) / SQUASH
            t = np.clip(((x - ax) * dx + (y - ay) / SQUASH * dy) / (dx * dx + dy * dy), 0, 1)
            off = np.hypot(x - ax - t * dx, (y - ay) / SQUASH - t * dy)
            wide = 1.5 if k == 1 else 1.0
            colour = mix(colour, rgb(P.JOINT), 0.35 * smooth(wide + 1.8, wide, off))
            colour = mix(colour, rgb(P.VEIN), 0.85 * smooth(wide + 0.5, wide - 0.5, off))
    return colour


def platform(x, y):
    rho = np.hypot(x - MIDDLE[0], (y - MIDDLE[1]) / SQUASH)
    turn = np.mod(np.arctan2((y - MIDDLE[1]) / SQUASH, x - MIDDLE[0]) / (2 * np.pi), 1)
    fine = (noise(x, y, 9, 1, 3) - 0.5) * 2.6 + (noise(x, y, 34, 2, 2) - 0.5) * 1.6
    colour, gap = rings(x, y, rho, turn, fine)
    inside, off = to_border(x, y), to_spoke(x, y)
    stone, own = trim(rho, off, SPOKE, fine)
    colour, gap = lay(colour, gap, mix(colour, stone, QUIET), own, smooth(SPOKE + 1, SPOKE - 1, off))
    beyond, joint = outer(x, y, fine)
    colour, gap = lay(colour, gap, beyond, joint, smooth(0.8, -0.8, inside))
    stone, own = trim(np.where(np.abs(y - 450) * 1.6 > np.abs(x - 800), x, y / SQUASH), inside, BORDER, fine, 156)
    colour, gap = lay(colour, gap, stone, own, smooth(BORDER + 1, BORDER - 1, np.abs(inside)))
    up = np.zeros(x.shape, F)
    colour, gap, up = seal(x, y, rho, turn, colour, gap, up, fine)
    colour, gap = coping(x, y, colour, gap, fine)
    colour = mix(veins(x, y, worn(x, y, rho, colour)), rgb(P.JOINT), gap * 0.78)
    return studs(x, y, colour, up - 1.2 * gap)


def lie(x, y, layout, dressed):
    """The platform, and far under it the land the clouds hide."""
    colour, up = platform(np.clip(x, 0, 1600), np.clip(y, 0, 900))
    # A little past its edge, so that the last row of the floor's picture is stone.
    on = edge_of(x, y) >= -4
    low = mix(rgb(P.DEEP), rgb(P.DEEP_LOW), smooth(0.35, 0.65, noise(x, y, 700, 31, 3)))
    return np.where(on, up, BELOW).astype(F), np.where(on[..., None], colour * (0.975 + 0.05 * noise(x, y, 24, 14)[..., None]), low).astype(F)
