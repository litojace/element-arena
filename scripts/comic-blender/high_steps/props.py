"""What stands about on all three: candles burnt down together, black glass,
bits of the mount. Each (across the picture, the row of its foot, how tall it
shows, its own seed)."""
import random

import trailkit  # noqa: F401
import kit
from hearth_town import flags, wax
from kinds import THING
from peaks.props import obsidian

from .views import on


def candles(camera, *spots):
    for unit, row, tall, seed in spots:
        x, y, k = on(camera, unit, row)
        wax.group(x, y, tall * k, seed, crowd=True)


def glass(camera, *spots):
    for unit, row, tall, seed in spots:
        x, y, k = on(camera, unit, row)
        kit.stand(obsidian(seed), (x, y, 0), tall * k / 0.50, 0, THING)


def grit(camera, count, rows, seed, keep=lambda x, y: True):
    r, spots = random.Random(seed), []
    while len(spots) < count:
        x, y, k = on(camera, r.uniform(0, 3600), r.uniform(*rows))
        if keep(x, y):
            spots.append((x, y, k * (4 + 13 * r.random() ** 2)))
    flags.grit(spots, seed)
