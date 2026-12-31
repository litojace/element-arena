"""The sea of cloud behind the rail. We look across it, not down on it, so it
is banks behind banks: Blender makes a dozen on one sheet, and they are laid in
rows here, small and hazy at the horizon, great and clear near us, their feet
lost in mist. They heap up in some places and lie low in others. The strip goes
round: what passes its end comes in at its start."""
import math
from dataclasses import replace

import comickit  # noqa: F401
import cv2
import numpy as np
from heights_hours import SUNRISE
from noise import mix, rgb, smooth
from panel_camera import HORIZON_ROW

from . import heap

F = np.float32
COLS, ROWS, CELL = 4, 3, (640, 400)       # the sheet: a bank to a cell, in the comic's units
STANDS = 250                              # its foot's row in its cell
WINDOW = 0, COLS * CELL[0], 0, ROWS * CELL[1]
CAMERA = heap.CAMERA
AIR = replace(SUNRISE.near, sea=("#a48fce", "#efc8d4", "#fff3da"))
HAZE, MIST = "#ffdfc6", "#d9bfdc"         # what the distance is lost in, and what lies between the banks
LONG, TOP, BOTTOM = 3600, 404, 820        # the strip, as the comic's rows
LINES = 10
SEED = 5
LOW, HIGH = 0.38, 0.92                    # a bank's height to its width, where the sea is quiet and where it heaps up


def lay():
    for i in range(COLS * ROWS):
        bank = heap.Heap(40 + i, rounds=8 + i % 4, wide=2.1, big=0.62 + 0.10 * (i % 3), deep=True)
        bank.stand(CELL[0] * (i % COLS + 0.5), CELL[1] * (i // COLS) + STANDS, 1.25, 230)
    heap.light()


def lines():
    """Each row of banks from the horizon to us: where its feet are, how large
    it is, how much of it the haze takes."""
    for near in np.linspace(0, 1, LINES):
        yield HORIZON_ROW + 8 + 290 * near ** 1.7, 0.16 + 0.95 * near ** 1.25, 0.80 * (1 - near) ** 1.3


def gathered(r):
    """Where along the strip the banks of a line gather: 0 to 1 at a place,
    the same at both its ends."""
    waves = [(n, r.uniform(0, math.tau), r.uniform(0.6, 1.0)) for n in (2, 3, 5)]
    most = sum(much for *_, much in waves)
    return lambda unit: 0.5 + 0.5 * sum(much * math.sin(math.tau * n * unit / LONG + turn) for n, turn, much in waves) / most


def painted(layer):
    sheet, k, r = layer.fog(AIR), layer.scale, np.random.default_rng(SEED)
    cw, ch = (round(n * k) for n in CELL)
    banks = [sheet[y * ch:(y + 1) * ch, x * cw:(x + 1) * cw] for y in range(ROWS) for x in range(COLS)]
    out = np.zeros((round((BOTTOM - TOP) * k), round(LONG * k), 4), F)
    for foot, size, haze in lines():
        there = gathered(r)
        misted(out, (foot - TOP - 62 * size) * k, 170 * size * k, mix(rgb(MIST), rgb(HAZE), haze))
        count = round(LONG / (190 * size))
        for i in range(count):
            unit = LONG * (i + r.uniform(-0.4, 0.4)) / count
            crowd = there(unit % LONG)
            one = size * (0.70 + 0.45 * crowd) * r.uniform(0.8, 1.2)
            flat = LOW + (HIGH - LOW) * smooth(0.25, 0.85, crowd)
            bank = cv2.resize(banks[r.integers(len(banks))], None, fx=one, fy=one * flat, interpolation=cv2.INTER_AREA)
            put(out, bank, round(unit * k - bank.shape[1] / 2), round((foot - TOP - STANDS * one * flat) * k), haze)
    return out


def misted(out, row, soft, colour):
    """Mist over what lies behind a line, thicker toward its feet, down to the
    strip's own foot."""
    cover = smooth(0, 1, (np.arange(out.shape[0], dtype=F) - row) / soft)[:, None, None]
    over(out, np.broadcast_to(colour, (*out.shape[:2], 3)), np.broadcast_to(cover, (*out.shape[:2], 1)))


def put(out, bank, x, y, haze):
    """A bank in its line, its foot melting away, round the strip's end if it
    reaches past it."""
    tall, wide = out.shape[:2]
    y0, y1 = max(0, y), min(tall, y + bank.shape[0])
    if y1 <= y0:
        return
    down = np.linspace(0, 1, bank.shape[0], dtype=F)[:, None, None]
    sides = smooth(0, 0.22, 0.5 - np.abs(np.linspace(-0.5, 0.5, bank.shape[1], dtype=F)))[None, :, None]
    cover = (bank[..., 3:] * smooth(0.88, 0.34, down) * sides)[y0 - y:y1 - y]
    columns = np.arange(x, x + bank.shape[1]) % wide
    part = out[y0:y1][:, columns]
    over(part, mix(bank[y0 - y:y1 - y, :, :3], rgb(HAZE), haze), cover)
    out[y0:y1, columns] = part


def over(under, colour, cover):
    whole = cover + under[..., 3:] * (1 - cover)
    under[..., :3] += (colour - under[..., :3]) * (cover / np.maximum(whole, 1e-4))
    under[..., 3:] = whole
