"""Notes and small umbrellas pressed into a few of the floor's plates, in thin
open lines: no closed ring, nothing that could be taken for a warning."""
import math

import courtkit  # noqa: F401
import cv2
import numpy as np

SHARP = 3   # map px to a px of the floor
LINE = 2.6  # how wide a pressed line is, px


def line(sheet, points, wide=LINE):
    spots = np.round(np.array(points) * SHARP * 16).astype(np.int32)
    cv2.polylines(sheet, [spots.reshape(-1, 1, 2)], False, 1.0, max(1, round(wide * SHARP)), cv2.LINE_AA, 4)


def head(x, y, s):
    """A note's head: an oval that leans, left open at its stem."""
    turn = math.radians(-22)
    for t in np.linspace(0.35, 2 * math.pi - 0.25, 30):
        a, b = 11 * s * math.cos(t), 7.5 * s * math.sin(t)
        yield x + a * math.cos(turn) - b * math.sin(turn), y + a * math.sin(turn) + b * math.cos(turn)


def quaver(sheet, x, y, s):
    line(sheet, list(head(x, y, s)))
    line(sheet, [(x + 11 * s, y - 4 * s), (x + 11 * s, y - 52 * s)])
    line(sheet, [(x + 11 * s + 17 * s * math.sin(1.9 * t), y - 52 * s + 30 * s * t) for t in np.linspace(0, 1, 14)])


def pair(sheet, x, y, s):
    for dx, dy in ((-20, 4), (22, -4)):
        line(sheet, list(head(x + dx * s, y + dy * s, s)))
        line(sheet, [(x + (dx + 11) * s, y + (dy - 4) * s), (x + (dx + 11) * s, y + (dy - 46) * s)])
    for lower in (0, 9):
        line(sheet, [(x - 9 * s, y + (-42 + lower) * s), (x + 33 * s, y + (-50 + lower) * s)], LINE * 1.3)


def brolly(sheet, x, y, s):
    """An umbrella from the side, as the twins are."""
    line(sheet, [(x - 30 * s * math.cos(t), y - 30 * s * math.sin(t)) for t in np.linspace(0, math.pi, 30)])
    for k in range(3):
        mid = x + (k - 1) * 20 * s
        line(sheet, [(mid - 10 * s * math.cos(t), y - 6 * s * math.sin(t)) for t in np.linspace(0.1, math.pi - 0.1, 10)])
    line(sheet, [(x, y - 36 * s), (x, y - 30 * s)])
    line(sheet, [(x, y - 4 * s), (x, y + 24 * s), *((x + 7 * s - 7 * s * math.cos(t), y + 24 * s + 7 * s * math.sin(t)) for t in np.linspace(0, math.pi, 10))])


# Each, and how far its starting point lies from its own middle.
SIGNS = dict(quaver=(quaver, -8, 23), pair=(pair, -6, 21), brolly=(brolly, 0, 5))


def press(signs):
    """A sheet with these signs (which, and the middle of its plate) on it: for
    any place, how much a line is pressed in there, and how much its lit lip."""
    sunk = np.zeros((900 * SHARP, 1600 * SHARP), np.float32)
    for sign, x, y in signs:
        draw, left, up = SIGNS[sign]
        draw(sunk, x + left, y + up, 1.0)
    sunk = cv2.GaussianBlur(sunk, (0, 0), 0.5 * SHARP)
    off = round(1.8 * SHARP)
    lips = np.clip(np.roll(sunk, (off, off // 2), (0, 1)) - sunk, 0, 1)

    def at(x, y):
        across, down = (x * SHARP).astype(np.float32), (y * SHARP).astype(np.float32)
        return tuple(cv2.remap(s, across, down, cv2.INTER_LINEAR, borderValue=0) for s in (sunk, lips))

    return at
