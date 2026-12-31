"""The Wreck near us: the hull on the left, her anchor before her, firm sand
where the cast stands, a thin current across the picture's foot, the old
mooring posts going off to the right (backdrops/shallows-ground.ts names where
each thing's foot is)."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING

import still_water
from shallows_light import SKY, daylight
from standing import Place, lay_ground, pebbles
from tidal_flats import LEVEL, Flats, bank_at

from . import things
from .hull import wreck
from .views import PANEL

WRECK = (775, 15.9)      # across, away
ANCHOR = (1398, 10.75)
# The posts: across, the row its foot shows on, how tall (the picture's units).
POSTS = ((2844, 672, 190), (3017, 642, 142), (3139, 620, 118), (3229, 604, 84))


def heaps():
    x, y = PANEL.spot(*WRECK)
    ax, ay = PANEL.spot(*ANCHOR)
    return ((x - 0.1, y - 0.55, 2.15, 1.3, 0.11), (x - 1.3, y - 0.75, 1.2, 0.8, 0.07), (x + 1.35, y - 0.35, 1.2, 0.8, 0.10),
            (ax + 0.12, ay - 0.02, 0.62, 0.42, 0.06), (ax - 1.42, ay - 0.10, 0.40, 0.30, 0.05))


GROUND = Flats(front=bank_at(PANEL, 832, 15), heaps=heaps())


def lay_up(p):
    x, y, _ = p.at(*WRECK)
    kit.stand(wreck(), (x, y, 0.0), index=THING)
    x, y, z = p.at(*ANCHOR)
    a = things.anchor(1)
    kit.stand(a.mesh(), (x, y, z), index=THING)
    # (the first link's end lies a little over the ring it goes round)
    top = np.array((x, y, z)) + np.array(a.held) + (0, 0, 0.012)
    # plumb from her ring to the sand, then away over it to the left, and under
    fall = [tuple(top - (0, 0, d)) for d in np.linspace(0, top[2] - p.on(top[0], top[1])[2] - 0.03, 8)]
    lie = []
    for d in np.linspace(0.05, 1.72, 26):
        cx, cy = top[0] - d, top[1] - 0.06 + 0.055 * np.sin(d * 5.2)
        lie.append((cx, cy, p.on(cx, cy)[2] + 0.022 - 0.06 * max(0.0, d - 1.55) / 0.17))
    things.chain(p, "anchor-chain", fall + lie, a.held_along)


def moor(p):
    for i, (u, row, tall) in enumerate(POSTS):
        away = PANEL.away_at(row)
        p.stand(things.mooring_post, i, u, away, tall * away / PANEL.focal, (0.0, 0.4, -0.3, 0.2)[i])


def tide_left(p):
    """Weed, shells and stars; nothing in the strip the cast's feet are in."""
    r = np.random.default_rng(45)
    spots = []
    while len(spots) < 54:
        u, away = float(r.uniform(20, 3580)), float(9.4 + 14 * r.random() ** 1.7)
        x, y = p.camera.spot(u, away)
        if p.on(x, y)[2] < LEVEL + 0.02 or (380 < u < 1120 and away > 13):
            continue
        spots.append((u, away, float(r.uniform(0.55, 0.85))))
    for u, away, k in ((260, 7.4, 0.55), (520, 6.7, 0.5), (3110, 7.0, 0.55), (3390, 7.7, 0.55), (90, 6.5, 0.5), (3300, 6.35, 0.5)):
        spots.append((u, away, k))
    things.strewn(p, spots)


def grit(many=210):
    r = np.random.default_rng(37)
    for _ in range(many):
        yield float(r.uniform(-50, 3650)), float(6.25 + 9 * r.random() ** 1.6)


def calm(camera):
    """The pools lie still: a thin mirror over their own water, for the anchor,
    the nearest post and the hull's foot. Not the current near us nor the sea."""
    level = LEVEL + 0.003
    still_water.lay(camera, (8.8, 23.0), level, lambda x, y: level - GROUND.heights(x, y), bed="#ffffff", light="#ffffff", name="pools-mirror", waves=0.05, most=0.55)


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, 48.0), GROUND)
    pebbles(p, grit(), colour="#a89a8c", light="#d9cbb4")
    lay_up(p)
    moor(p)
    tide_left(p)
    GROUND.pour(camera, (3.6, 70.0))
    calm(camera)
    daylight()
    still_water.reflect_sky(camera, SKY, 1.0)
    return camera
