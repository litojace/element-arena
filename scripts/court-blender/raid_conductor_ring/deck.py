"""The floor people fight on: long strips of copper plate with folded seams, laid
flat and straight. Rain has turned it green; copper shows where metal wears, along
the folds and round the rivets. In its middle lies an open umbrella seen from
above, cut from plates that are still copper. Nothing on it stands up."""
import functools

import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P
from . import plan
from .pressed import press

F = np.float32
SQUASH = 0.65


def roll(i, j, k):
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def noise(x, y, wide, seed, octaves=3):
    return wn.at(x, y / SQUASH, wide, 5300 + seed, octaves)


def plates(x, y):
    """Px to the strip's folded seam (left of it under 0), px to the plate's
    flat joint, which plate, and how far across and down it a point lies."""
    i = np.floor(x / plan.STRIP)
    long = plan.PLATE * SQUASH
    v = y + long * roll(i, 0, 2)
    j = np.floor(v / long)
    a, b = x - i * plan.STRIP, v - j * long
    fold = np.where(a < plan.STRIP / 2, a, a - plan.STRIP)
    return fold, np.minimum(b, long - b), i, j, a / plan.STRIP, b / long


def middle(strip, y):
    """The middle of the plate in that strip that lies under `y`. In the
    ground's own precision, or `roll` lays another plate there."""
    _, _, _, _, _, down = plates(np.array([(strip + 0.5) * plan.STRIP], F), np.array([y], F))
    return (strip + 0.5) * plan.STRIP, y + (0.5 - float(down[0])) * plan.PLATE * SQUASH


@functools.cache
def signs():
    return press([(sign, *middle(strip, y)) for sign, strip, y in plan.SIGNS])


def canopy(x, y):
    """The umbrella in the floor's middle: how far inside its hem a point lies,
    px to the nearest rib (left of it under 0), which panel, how far out (0 to 1)."""
    (mx, my), r, n = plan.CANOPY["at"], plan.CANOPY["r"], plan.CANOPY["panels"]
    out, turn = np.hypot(x - mx, y - my), (np.arctan2(y - my, x - mx) / (2 * np.pi) + 1) % 1 * n
    k = np.floor(turn)
    off = turn - k
    # Between two ribs the hem draws in.
    hem = r * (1 - plan.CANOPY["scallop"] * np.sin(np.pi * off))
    way = np.where(off < 0.5, off, off - 1)
    return hem - out, way * 2 * np.pi / n * out, k, out / r


def rivets(a, b):
    """A rivet near each corner of a plate (`a`, `b`: px to its two edges)."""
    return np.hypot(np.abs(a) - plan.RIVET["in"], b - plan.RIVET["in"])


def brow(x, y, rib, k):
    """What tells the umbrella's panels for metal: how much cool sky lies along
    the ones turned to it, and how near one of its rim's rivets a point is (px)."""
    (mx, my), r, n = plan.CANOPY["at"], plan.CANOPY["r"], plan.CANOPY["panels"]
    dx, dy, turn = x - mx, y - my, (k + 0.5) / n * 2 * np.pi
    # On a flat panel: how far out it lies, and how far to the side of its middle.
    u, v = dx * np.cos(turn) + dy * np.sin(turn), dy * np.cos(turn) - dx * np.sin(turn)
    # Up and to the left the sky is open: one thin slanting band on each panel there.
    facing = smooth(0.1, 0.9, np.cos(turn - np.pi * 1.25))
    band = smooth(0.050 * r, 0, np.abs(u - 0.30 * v - 0.56 * r))
    # A rivet at each side of a rib's end, and one in the middle of the hem.
    inset = plan.RIVET["in"]
    side = np.hypot(np.abs(rib) - inset, np.sqrt(np.maximum(u * u + v * v - rib * rib, 0)) - 0.90 * r)
    return facing * band, np.minimum(side, np.hypot(u - r * (1 - plan.CANOPY["scallop"]) + inset, v))


def sheet(tones, which):
    """A sheet's own tone: `which` runs from 0 to 1 over the tones there are."""
    return np.stack([rgb(c) for c in tones]).astype(F)[(which * (len(tones) - 1e-3)).astype(int)]


def tops(x, y):
    fold, joint, i, j, across, down = plates(x, y)
    inside, rib, k, out = canopy(x, y)
    mid = smooth(-0.5, 0.5, inside)
    # Whole sheets, each with a tone of its own: green plates, and the umbrella's
    # panels in copper. Nothing soft runs on from one sheet to the next.
    which = np.where(inside > 0, 40 + k, i)
    row = np.where(inside > 0, 7, j)
    tone = roll(which, row, 5)
    colour = mix(sheet(P.FLOOR, tone), sheet(P.PANELS, (k * 3 % 8) / 8), mid)
    own = 1000 * roll(which, row, 9)
    broad, patch, grain = noise(x + own, y, 420, 1), noise(x, y + own, 130, 2), noise(x, y, 7, 3)
    # Metal: a soft sheen over each sheet, the long way it was rolled.
    sheen = np.where(inside > 0, 0.5 - np.abs(out - 0.55), 0.5 - np.abs(across + 0.35 * down - 0.55))
    shade = 1 + 0.07 * (broad - 0.5) + 0.06 * (patch - 0.5) + 0.05 * (grain - 0.5) + 0.08 * (roll(which, row, 7) - 0.5) + 0.13 * sheen
    colour = colour * shade[..., None]
    edge = np.where(inside > 0, rib, fold)
    flat = np.where(inside > 0, 99.0, joint)
    sky, pins = brow(x, y, rib, k)
    far = np.where(inside > 0, pins, rivets(fold, joint))
    # Copper shows where metal wears: beside the folds, at the joints, round the rivets.
    rubbed = np.maximum.reduce([smooth(13, 3, np.abs(edge)), 0.8 * smooth(9, 2, flat), smooth(9, 3, far)])
    rubbed = rubbed * smooth(0.25, 0.70, noise(x, y, 34, 6)) * (1 - mid)
    colour = mix(colour, rgb(P.BARE) * shade[..., None], P.WORN * rubbed)
    # Brighter where feet polish it: on the folds and along the ribs.
    lit = smooth(4.6, 2.6, np.abs(edge + 1.2)) * smooth(0.2, 1.4, np.abs(edge + 1.2))
    dark = smooth(3.4, 0.8, np.abs(edge - 3.0))
    hem = np.abs(inside)
    colour = mix(colour, rgb(P.SHEEN), 0.20 * sky * mid)
    colour = mix(colour, mix(rgb(P.EDGE), rgb(P.FOLDED), mid), (0.34 + 0.20 * mid) * lit)
    colour = mix(colour, rgb(P.SEAM), np.maximum.reduce([0.62 * dark, 0.60 * smooth(2.2, 0.5, flat), 0.60 * smooth(2.8, 0.8, hem)]))
    colour = mix(colour, rgb(P.EDGE), 0.26 * np.maximum(smooth(2.2, 0.6, np.abs(flat - 3.6)), smooth(2.2, 0.6, np.abs(inside - 4.4))))
    # Rivets along the plates' ends.
    colour = mix(colour, rgb(P.SEAM), 0.55 * smooth(4.8, 3.2, far))
    colour = mix(colour, rgb(P.EDGE), 0.50 * smooth(3.0, 1.6, far))
    # Old green has crept out of the folds, most toward the floor's rim.
    rim = smooth(260, 40, np.minimum.reduce([x, 1600 - x, y, 900 - y]))
    crept = smooth(20, 3, np.minimum(np.abs(edge), flat)) * smooth(0.42, 0.72, noise(x, y, 60, 4)) * (0.35 + 0.65 * rim)
    colour = mix(colour, rgb(P.VERDIGRIS), 0.20 * crept * (1 - mid))
    # Notes pressed into a few plates, as quiet as the seams.
    sunk, high = signs()(x, y)
    colour = mix(mix(colour, rgb(P.SEAM), 0.55 * sunk), rgb(P.EDGE), 0.42 * high)
    up = 2.2 * smooth(4.0, 2.0, np.abs(edge)) - 0.9 * smooth(2.0, 0.4, np.minimum(flat, hem)) + 1.2 * smooth(3.4, 1.6, far) - 0.8 * sunk
    return up, colour


def lie(x, y, layout, dressed):
    up, colour = tops(x, y)
    far = smooth(0, 3, np.maximum.reduce([-x, x - 1600, -y, y - 900]))
    return (up * (1 - far) + plan.BELOW * far).astype(F), mix(colour, rgb(P.DEEP), far).astype(F)
