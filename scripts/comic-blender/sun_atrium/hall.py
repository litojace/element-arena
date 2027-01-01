"""The hall by its window's light (sun-atrium)."""
import trailkit  # noqa: F401
import kit
from glass_town import flowers, fountain, potted, stone, vault
from kinds import THING
from kit import Shape
from promenade.props import crystal_bird, gilt

import promenade_plan as plan
from promenade_hours import ATRIUM

from . import walls, window
from .views import BACK, BASKETS, COLUMNS, FOUNTAINS, NEAR, PALMS, ROWS, RUNWAY, STATUES, TALL, VAULT, WALL, WINDOW


def basket(x, d, seed):
    """Flowers in a gilt bowl, hung on three chains from the beam."""
    s = Shape("basket", seed)
    px, py, top = plan.at(x, d, TALL)
    z = top - 250 / plan.UNIT
    s.use(gilt()).lathe([(0.012, -0.165), (0.06, -0.155), (0.125, -0.10), (0.155, 0.0), (0.160, 0.012), (0.140, 0.012)], 32, (px, py, z), close=False)
    s.ball((px, py, z - 0.185), 0.028, n=2)
    for a, b in ((-0.14, 0.05), (0.14, 0.05), (0.0, -0.13)):
        s.tube([(px, py, top), (px + a, py + b, z)], 0.007, 6)
    flowers.heap(s, ((px - 0.17, px + 0.17), (py - 0.14, py + 0.10), (z - 0.01, z + 0.16)), 34, 0.046, leaves=1.2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def furnish():
    for side in (-1, 1):
        for i, d in enumerate(ROWS):
            stone.column(side * COLUMNS, d, TALL, 60, i)
        stone.beam(side * COLUMNS, 620, BACK, TALL)
        for d in BASKETS:
            basket(side * COLUMNS, d, d + side)
    for i, (x, d, tall) in enumerate(PALMS):
        potted.stand((*plan.at(x, d)[:2], 0), tall / plan.UNIT, 0 if x < 0 else 3.1416, 81 + i)
    for i, (x, d) in enumerate(FOUNTAINS):
        fountain.stand((*plan.at(x, d)[:2], 0), 95 + i)
    for i, (x, d) in enumerate(STATUES):
        kit.stand(crystal_bird(i), (*plan.at(x, d)[:2], 0), 1.0, 0, THING, mirror=x > 0)


def build(camera, look_only=False):
    stone.pavement(NEAR, BACK, WALL, 210, RUNWAY)
    walls.stand()
    vault.stand("#8f9ae0", 0.5, 0.10, (620, *ROWS, BACK), VAULT)
    furnish()
    at, k = plan.at(0, BACK, WINDOW["up"]), WINDOW["r"] / plan.UNIT
    at = (at[0], at[1] - 0.03, at[2])
    window.stand(at, k)
    window.shine(at, k, 22)
    ATRIUM.light()
    return camera
