"""The big near roofs at both sides, and rows of others behind them down to
the far town. No window is lit."""
import numpy as np

import trailkit  # noqa: F401
from coil_hours import STORM
from coil_town import rows
from coil_town.power import NONE
from coil_town.rows import House

from .views import PANEL

# The near ones, where the painter has them: middle, foot, width, floors, roof, wall.
NEAR = (House(250, 1130, 540, 1, "gable", "rust", "west", 501, "copper"), House(745, 1090, 420, 1, "vault", "plum", "west", 502, "patina"),
        House(2850, 1090, 440, 1, "gable", "slate", "east", 503, "patina"), House(3345, 1160, 560, 1, "vault", "teal", "east", 504, "copper"))
# Behind them: the row their fronts stand on, how wide they show, how many across.
BEHIND = ((900, 300, 9), (770, 215, 13), (680, 150, 19), (610, 100, 28))
FLOORS, ROOFS, WALLS = (1, 2, 1, 1, 2), ("vault", "gable", "flat", "vault", "gable", "spool", "gable"), ("slate", "plum", "teal", "rust")


def behind():
    for j, (row, wide, many) in enumerate(BEHIND):
        r = np.random.default_rng(60 + j)
        for i in range(many):
            unit = (i + 0.5 + float(r.uniform(-0.16, 0.16))) * 3700 / many - 50
            k = i * 3 + j * 5
            yield House(unit, row + float(r.uniform(-0.04, 0.04)) * wide, wide * float(r.uniform(0.86, 1.1)), FLOORS[k % 5] if j else 1, ROOFS[k % 7], WALLS[(k // 2) % 4], "west" if unit < 1800 else "east", 510 + k, ("copper", "patina")[(k // 3) % 2])


def build(camera, look_only=False):
    for h in (*behind(), *NEAR):
        rows.stand(h, PANEL, NONE)
    STORM.light()
    return camera
