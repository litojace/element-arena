"""The coliseum's floor: broad worn slabs with sand the wind has laid over
them in long drifts, so that stone shows between, polished where all have run."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from sand import ripples

from . import palette as P
from .flank_plan import banks
from .mosaic import band
from .paving import ashlar, either, wheel
from .veins import veins

F = np.float32
SQUASH = 0.65
WIDE = 176         # px across a slab, more or less
# The wheel the middle is paved in, round its pillar: rings of wedges (from,
# to, how many; px of ground), and which of them is mosaic.
MIDDLE = 800, 480 / SQUASH
RINGS = (0, 84, 8), (84, 150, 12), (150, 230, 1), (230, 304, 18)
MOSAIC, HORNS = 2, 12
PROUD = 1.5        # how high a slab stands over its joints (drawn px)

CALM = 0.70        # how much of the stones' own contrast is left

YARD = -64         # how low the yard toward us lies (drawn px)


def noise(x, y, wide, seed, octaves=4):
    """Noise lying on the ground: blobs `wide` px across, as deep as the camera squashes them."""
    return wn.at(x, y / SQUASH, wide, 700 + seed, octaves)


def drift(x, y, layout):
    """How high the sand lies (drawn px over the joints' foot; under PROUD the
    slabs come through), and how far along the wind a point is."""
    deep = y / SQUASH
    along = 0.86 * x + 0.5 * deep + (noise(x, y, 520, 1, 2) - 0.5) * 420
    across = 0.86 * deep - 0.5 * x + (noise(x, y, 480, 2, 2) - 0.5) * 260
    # Long tongues that lie along the wind.
    tongue = wn.at((along / 2.7).astype(F), across.astype(F), 250, 703, 3)
    high = PROUD + (tongue - 0.635) * 26
    for o in layout["cover"]:
        # Bare where the wind is squeezed past a pillar, banked in its lee.
        cx, cy = o["x"] + o["w"] / 2, (o["y"] + o["h"] * 0.86) / SQUASH
        away = np.hypot(x - cx, deep - cy)
        lee = np.hypot((x - cx - 74) / 1.5, deep - cy - 30)
        high = high - 4.0 * np.exp(-((away / 110) ** 2)) + 5.5 * np.exp(-((lee / 62) ** 2))
    # The wind sweeps the middle, where the pillars stand open to it.
    high = high - 4.2 * np.exp(-((np.hypot(x - MIDDLE[0], deep - MIDDLE[1]) / 330) ** 4))
    edge = np.minimum.reduce([x, 1600 - x, y * 1.3, (900 - y) * 1.3])
    high = high + 8 * smooth(80, 0, edge + (noise(x, y, 90, 4) - 0.5) * 70)
    return high, along


def stone(x, y, fine, mid):
    """The paving alone: color, height over the joints' foot (drawn px), and
    where its seams run (0 to 1)."""
    # Their edges are worn, not crooked.
    at = x + (mid - 0.5) * 7 + (fine - 0.5) * 4
    deep = y / SQUASH + (noise(x, y, 110, 6) - 0.5) * 8 + (fine - 0.5) * 3
    s = ashlar(at, deep, 3)
    built, out, round_ = wheel(x + (fine - 0.5) * 3, y / SQUASH + (mid - 0.5) * 5, MIDDLE, RINGS)
    whole = RINGS[-1][1]
    s.edge = np.minimum(s.edge, np.maximum(out - whole, 0))
    s = either(out < whole, built, s)
    pick = (s.chance(1) * len(P.SLABS)).astype(int).clip(0, len(P.SLABS) - 1)
    colour = np.stack([rgb(c) for c in P.SLABS]).astype(F)[pick]
    # Each leans its own way, a hair.
    lean = ((s.chance(2) - 0.5) * s.dx + (s.chance(3) - 0.5) * s.dy) / WIDE
    up = PROUD * smooth(1.0, 7.5, s.edge) + 1.4 * lean + 0.6 * (s.chance(4) - 0.5)
    # Here one has sunk, there one is gone and the sand has its place.
    sunk = (s.chance(12) < 0.12) & (out > whole)
    gone = (s.chance(13) < 0.055) & (out > whole)
    up = up - 1.1 * sunk - 6.0 * gone * smooth(1.0, 7.0, s.edge)
    colour = mix(colour, rgb(P.SLAB_EDGE), 0.22 * sunk)
    # Worn pale in the middle, darker along its rim, stained here and there.
    broad, grit = noise(x, y, 240, 7), noise(x, y, 9, 13, 3)
    colour = mix(colour, rgb(P.SLAB_WORN), 0.40 * smooth(8, 70, s.edge) * smooth(0.36, 0.66, broad))
    colour = mix(colour, rgb(P.SLAB_EDGE), 0.30 * smooth(17, 3, s.edge) * smooth(0.30, 0.62, mid))
    # Beds of the quarry show as faint bands, each slab's its own way.
    turn = s.chance(6) * np.pi
    bed = noise(x * 0 + (s.dx * np.sin(turn) + s.dy * np.cos(turn)) * 6 + 900 * s.chance(7), (s.dx * np.cos(turn) - s.dy * np.sin(turn)) * 0.6, 60, 14, 3)
    colour = colour * (1 + 0.10 * (bed - 0.5) + 0.10 * (mid - 0.5) + 0.07 * (fine - 0.5))[..., None]
    # Pits where softer grains have gone.
    pit = smooth(0.70, 0.80, grit) * smooth(0.46, 0.66, fine)
    colour = mix(colour, rgb(P.SLAB_EDGE), 0.28 * pit)
    # The arris that faces the sun is rubbed bright.
    toward = np.where(s.dx * 0.8 + s.dy * 0.6 < 0, 1.0, 0.15)
    colour = mix(colour, rgb(P.SLAB_LIT), 0.30 * toward * smooth(3.5, 5.5, s.edge) * smooth(10, 6.5, s.edge) * smooth(0.38, 0.55, fine))
    joint = smooth(3.4, 1.2, s.edge + (fine - 0.5) * 3.4)
    colour = mix(colour, rgb(P.JOINT), 0.42 * joint)
    # One in six has cracked through; the crack wanders.
    way = s.chance(8) * np.pi
    off = np.abs(s.dx * np.sin(way) + s.dy * np.cos(way) + (noise(x, y, 90, 8) - 0.5) * 46 + (fine - 0.5) * 9)
    crack = smooth(2.3, 0.8, off) * (s.chance(9) < 0.17) * (1 - joint)
    colour, up = mix(colour, rgb(P.CRACK), 0.34 * crack), up - 0.8 * crack - 0.3 * pit
    # The band of mosaic lies level, a hair under the slabs.
    r0, r1, _ = RINGS[MOSAIC]
    laid = smooth(r0 + 1.0, r0 + 2.4, out) * smooth(r1 - 1.0, r1 - 2.4, out)
    small, lost = band(out, round_, r0 + 2, r1 - 2, HORNS, mid, noise(x, y, 74, 21, 3))
    seam = np.maximum(joint, crack) * (1 - laid)
    return mix(colour, small, laid), up + (PROUD - 0.4 - 0.8 * lost - up) * laid, seam


def floor(x, y, layout):
    broad, mid, fine = noise(x, y, 420, 10), noise(x, y, 110, 11), noise(x, y, 26, 12)
    colour, up, seam = stone(x, y, fine, mid)
    # Fighters, shots and rings are looked for on it: its marks stay near one tone.
    colour = mix(rgb(P.STONE), colour, CALM)
    colour, up = veins(x, y, layout, colour, up, seam)
    high, along = drift(x, y, layout)
    high = high + (mid - 0.5) * 5 + (fine - 0.5) * 2.2
    small = ripples(along + (mid - 0.5) * 60 + (fine - 0.5) * 7, 14.5, 0.72)
    deep = smooth(PROUD + 0.8, PROUD + 5, high)
    sand = mix(rgb(P.SAND), rgb(P.SAND_LIT), 0.7 * deep * smooth(0.35, 0.65, broad))
    sand = sand * (1 + deep * (0.045 * smooth(0.55, 0.95, small) - 0.05 * smooth(0.34, 0.0, small)))[..., None]
    # Sand lies in what is lower than itself, and thins out over the stone.
    over = smooth(-0.7, 0.9, high - up)
    dusted = 0.30 * smooth(-3.6, -0.4, high - up)
    colour = mix(mix(colour, sand, dusted), sand, over)
    # A drift's own low edge, in its small shade.
    rim = smooth(-1.3, -0.35, high - up) * smooth(0.5, -0.3, high - up)
    colour = colour * (1 - 0.10 * rim)[..., None]
    top = PROUD + 5.5 * (1 - np.exp(-np.maximum(high - PROUD, 0) / 5.5))
    lies = np.maximum(up, np.minimum(high, top)) + 0.4 * small * deep * over
    return colour, lies


def level(x, y):
    """The lie of the land without its small forms, in drawn px: level behind
    and beside the floor, and a yard below its near edge."""
    beside = np.maximum(smooth(-60, -260, x), smooth(1660, 1860, x))
    # Under the floor the wall falls sheer; past its ends the land slopes down.
    sheer, slope = smooth(894, 898, y), smooth(800, 1010, y)
    return YARD * (sheer + (slope - sheer) * beside)


def land(x, y):
    """Dry grass on pale earth, trodden bare close to the arena."""
    broad, mid, fine = noise(x, y, 420, 30), noise(x, y, 120, 31), noise(x, y, 30, 32)
    bare = smooth(330, 60, np.hypot(np.maximum(np.abs(x - 800) - 820, 0), np.maximum(np.abs(y - 450) - 470, 0) / SQUASH) + (broad - 0.5) * 420)
    earth = mix(rgb(P.EARTH), rgb(P.EARTH_LIT), smooth(0.35, 0.65, mid))
    grass = mix(mix(rgb(P.GRASS), rgb(P.GRASS_DRY), smooth(0.36, 0.60, broad)), rgb(P.GRASS_LIT), 0.6 * smooth(0.45, 0.7, mid))
    grass = grass * (0.90 + 0.20 * fine)[..., None]
    grown = smooth(0.40, 0.52, mid * 0.6 + fine * 0.4 - 0.28 * bare + 0.06)
    # A cart track comes in from the left and one leaves to the right.
    track = np.minimum(np.abs(y - 700 - 60 * np.sin(x / 260)), 90)
    ruts = smooth(9, 3, np.abs(track - 13)) * smooth(-150, -330, x) + smooth(9, 3, np.abs(track - 13)) * smooth(1750, 1930, x)
    colour = mix(mix(earth, grass, grown), earth * 0.86, 0.7 * np.clip(ruts, 0, 1))
    return colour, 1.5 * grown * fine - 1.2 * np.clip(ruts, 0, 1)


def lie(x, y, layout, dressed):
    colour, up = floor(x, y, layout)
    out = np.maximum.reduce([-x, x - 1600, -y, y - 893])
    if (out > 0).any():
        # Sand has blown a little way past the floor's edge.
        # On both sides it lies under the fallen walls and past them.
        far = smooth(2, 46, out - 56 * (np.maximum(-x, x - 1600) > 0) + (noise(x, y, 60, 33) - 0.5) * 40)
        far = np.maximum(far, smooth(0, 4, y - 894))
        wild, rough = land(x, y)
        colour, up = mix(colour, wild, far), up + (rough - up) * far + banks(x, y)
    return (up + level(x, y)).astype(F), colour.astype(F)
