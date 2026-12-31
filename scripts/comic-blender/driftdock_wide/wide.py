"""Driftdock from afar with the tide out: the boardwalk across, the Wreck and
her anchor out on the Flats, the village to the right (`dock` in
backdrops/shallows-ground.ts: the planks' far edge is on 26)."""
from dataclasses import replace

import bpy
import trailkit  # noqa: F401
import kit
import numpy as np
from driftdock.deck import SAND
from kinds import THING
from shallows_light import daylight
from shallows_wreck import things
from shallows_wreck.hull import wreck
from standing import Place, lay_ground, pebbles
from tidal_flats import LEVEL, Flats

from . import village
from .views import PANEL

# The Flats lie lower than the planks: they are built from their own height
# and then let down, so that every row they show on is right.
FROM_SAND = replace(PANEL, eye=PANEL.eye - SAND)
SHORE = 47.0
WRECK, SIZE = (975, 27.0), 1.25   # across, away; how many times as large as near
ANCHOR = (1322, 23.0)


def heaps():
    (x, y), (ax, ay) = FROM_SAND.spot(*WRECK), FROM_SAND.spot(*ANCHOR)
    return ((x - 0.1, y - 0.7, 2.7, 1.7, 0.13), (x - 1.6, y - 0.9, 1.5, 1.0, 0.09), (x + 1.7, y - 0.45, 1.5, 1.0, 0.12), (ax + 0.1, ay, 0.9, 0.6, 0.07))


GROUND = Flats(seed=9, shore=SHORE, heaps=heaps())


def flats():
    p = Place(FROM_SAND, GROUND)
    lay_ground(FROM_SAND, (8.0, SHORE + 2), GROUND)
    r = np.random.default_rng(51)
    pebbles(p, [(float(r.uniform(-50, 3650)), float(18 + 12 * r.random())) for _ in range(120)], colour="#a89a8c", light="#d9cbb4")
    x, y, _ = p.at(*WRECK)
    kit.stand(wreck(), (x, y, 0.0), SIZE, index=THING)
    p.stand(lambda seed: things.anchor(seed).mesh(), 1, *ANCHOR)
    spots = []
    while len(spots) < 40:
        u, away = float(r.uniform(0, 3600)), float(18 + 14 * r.random())
        if p.at(u, away)[2] > LEVEL + 0.02 and not (640 < u < 1260 and away > 24):
            spots.append((u, away, float(r.uniform(0.9, 1.4))))
    things.strewn(p, spots)
    GROUND.pour(FROM_SAND, (8.0, SHORE))


def let_down(make, by):
    """Everything `make` stands, that much lower."""
    before = set(bpy.data.objects)
    make()
    for o in set(bpy.data.objects) - before:
        o.location.z += by


def build(camera, look_only=False):
    let_down(flats, SAND)
    village.build()
    daylight()
    return camera
