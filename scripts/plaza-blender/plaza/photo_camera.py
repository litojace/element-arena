"""The Photo Spot's camera on its tripod: an instant camera, cream and mint
with a stripe of three colors (the design in plaza-photo-camera.ts). It points
up and to the right, at whoever poses, so we see its back, its right side and
its roof, and the lens beyond them.

It is built straight, `right`, `ahead` and `up` in px as the design gives
them, then turned on its feet."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import UNIT, UP
from kinds import THING

from .screens import enamel

TURN = math.radians(-50)    # clockwise from straight up the map
FEET = 13.5                 # how far from its middle each foot stands
# The body: half its width, its back and front, its floor and roof, its corners.
HALF, NEAR, FAR, FLOOR, ROOF, ROUND = 19, -8, 6, 47.5, 78, 4.5
CREAM, MINT, INK = "#fff3dd", "#5cc7b2", "#3b3557"
# The body's colors from its floor up, each to the height it ends at.
BANDS = ((MINT, 54.3), ("#a37bf0", 55.8), ("#ffc93f", 57.3), ("#ff7fa8", 58.8), (CREAM, ROOF))
FLOWERS = ("#ff7fa8", "#ffd257", "#b98bff")


def at(right, ahead, up):
    return right / UNIT, ahead / UNIT, up / UP


def wide(height, half, low, high, r):
    """Half the width, at a height, of a plate with round corners."""
    into = max(low + r - height, height - high + r, 0)
    return half - r + math.sqrt(max(r * r - into * into, 0))


def block(s, mid, half, ahead, up, r, bevel=0.8, band=None):
    """A box with round corners `r` and its edges taken off (`bevel`), or only
    the `band` of it between two heights."""
    near, far = ahead
    low, high = band or up

    def ring(inset, y):
        size = half - inset, up[0] + inset, up[1] - inset, max(r - inset, 0.05)
        heights = np.clip((low + high) / 2 - (high - low) / 2 * np.cos(np.linspace(0, np.pi, 24)), size[1], size[2])
        half_at = [(wide(h, *size), h) for h in heights]
        return [at(mid + w, y, h) for w, h in half_at] + [at(mid - w, y, h) for w, h in reversed(half_at)]

    rows = [ring(bevel, near), ring(bevel * 0.3, near + bevel * 0.3), ring(0, near + bevel), ring(0, far - bevel), ring(bevel, far)]
    s.sheet([row + row[:1] for row in rows], smooth=False)
    n = len(rows[0])
    s.add(rows[0], [tuple(range(n))])
    s.add(rows[-1], [tuple(range(n - 1, -1, -1))])


def tripod(s):
    leg, joint, foot = enamel("#fffaf0", second="#f3e9da", glow=0.28, worn=0), enamel(MINT, glow=0.1, worn=0), enamel("#ff8fae", worn=0)
    for turn in (0, 128, 232):
        a = math.radians(turn)
        along = lambda t: at(*(math.sin(a) * (3 + (FEET - 3) * t), math.cos(a) * (3 + (FEET - 3) * t)), 44 + (2 - 44) * t)
        s.use(leg).tube([along(0), along(0.94)], 0.021, 12)
        s.use(joint).tube([along(0.52), along(0.62)], 0.028, 12)
        s.use(foot).tube([along(0.90), along(0.97)], 0.027, 12)
        s.ball(along(0.97), 0.027, (1, 1, 1), 2)


def lens(s):
    barrel = lambda y0, y1, r: s.tube([at(0, y, 63) for y in (y0, y1 - 0.6, y1)], [r / UNIT, r / UNIT, (r - 0.7) / UNIT], 40)
    s.use(enamel("#f1e5d2", worn=0))
    barrel(FAR - 1, 17, 9.8)
    s.use(enamel(INK, second="#57507a", worn=0))
    barrel(16, 23, 8.8)


def screen(s):
    """What it sees, small: sky, grass and the arch in flower."""
    left, right, low, high = -14.4, 7, 61, 75
    mid = (left + right) / 2
    half = (right - left) / 2
    block(s.use(enamel(INK, worn=0)), mid, half + 1.2, (NEAR - 0.4, NEAR + 1), (low - 1.2, high + 1.2), 2.6, 0.3)
    face = (NEAR - 0.7, NEAR)
    for color, band in (("#7fc46a", (low, low + 5)), ("#a9e8fb", (low + 5, high))):
        block(s.use(enamel(color, glow=0.35, worn=0)), mid, half, face, (low, high), 1.6, 0.2, band)
    y = NEAR - 0.9
    s.use(enamel("#ffffff", glow=0.35, worn=0))
    for side in (-1, 1):
        s.tube([at(mid + side * 6, y, low + 2.4), at(mid + side * 6, y, low + 7)], 0.0095, 8)
    for i in range(9):
        a = math.pi * i / 8
        s.use(enamel(FLOWERS[i % 3], glow=0.3, worn=0)).ball(at(mid + 6 * math.cos(a), y, low + 7 + 4.8 * math.sin(a)), 0.015, (1, 0.5, 1), 2)


def photo_camera(_key):
    s = kit.Shape("camera", 2)
    s.move(turn=(0, 0, TURN))
    tripod(s)
    block(s.use(enamel(INK, second="#6d6690", worn=0)), 0, 7, (-6, 6), (43, FLOOR + 1), 1.2)
    lens(s)
    low = FLOOR
    for color, high in BANDS:
        block(s.use(enamel(color, worn=0)), 0, HALF, (NEAR, FAR), (FLOOR, ROOF), ROUND, 1.0, (low, high))
        low = high
    screen(s)
    # The light that says it is ready, and two buttons.
    s.use(enamel(INK, worn=0)).ball(at(13, NEAR, 71.5), 0.031, (1, 0.35, 1.1), 3)
    s.use(enamel("#ff5470", glow=0.5, worn=0)).ball(at(13, NEAR - 0.5, 71.5), 0.022, (1, 0.6, 1.1), 3)
    for up in (65.5, 62.5):
        block(s.use(enamel("#c9b8a4", worn=0)), 13, 2.4, (NEAR - 0.8, NEAR + 1), (up - 0.9, up + 0.9), 0.8, 0.3)
    # On its roof: the flash, looking ahead, and the shutter's button.
    block(s.use(enamel(MINT, second="#8fe0cf", worn=0)), -5, 8, (-1, 5), (ROOF - 1, ROOF + 7), 1.6, 0.7)
    block(s.use(enamel("#ff7fa8", worn=0)), 12, 3, (-4, 2), (ROOF - 1, ROOF + 2.8), 0.9, 0.5)
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)
