"""The landing at the idol's foot by night, its corner to the left of us and
water past it (`landing` in backdrops/shallows-ground.ts and ENDS.landing:
its left edge from 898 across, 11 up, to 1525, 34 up; its front on 10)."""
import trailkit  # noqa: F401
import kit
import numpy as np
import water
from kinds import LITTLE, PAVING, THING
from kit import hue
from noise import mix, rgb, smooth
from shallows.stonework import ruin

import sea
import world_noise as wn
from causeway import stand_idol
from paved import courses
from ruins import wall
from shallows_moon import MOON_AT, SEA, SHINE, moonlight
from shallows_wreck.things import shells_on

from .views import PANEL

NEAR, FAR = PANEL.away_at(810), PANEL.away_at(594)
LEFT, RIGHT = -1.98, 15.0
IDOL = (2357, 702, 975)
LEVEL, UNPENNED = -0.40, 8.2


def landing():
    stones, rows = (ruin(0), ruin(1)), []
    y = NEAR
    while y < FAR - 0.2:  # the same courses all the way, so they close up as they go
        rows.append((y, min(FAR, y + 0.66)))
        y += 0.66
    for name, index, mine in (("near", PAVING, lambda y: y < UNPENNED), ("far", LITTLE, lambda y: y >= UNPENNED)):
        s = kit.Shape(f"landing-{name}", 6)
        for y0, y1 in rows:
            if mine(y0):
                courses(s, LEFT, min(RIGHT, y1 * 0.64 + 1.5), y0, y1, 1, 1.0, stones, gap=0.022 if index == PAVING else 0.008, uneven=0.006 if index == PAVING else 0.002, whole=True)
        kit.stand(s.mesh(), (0, 0, 0), index=index)
    s = kit.Shape("landing-wall", 6)
    s.use(hue("#3d3f4c", worn=0, vary=0)).box(((LEFT + RIGHT) / 2, (NEAR + FAR) / 2, -0.026), (RIGHT - LEFT - 0.04, FAR - NEAR - 0.04, 0.02), 0.002)
    wall(s, LEFT + 0.02, 6.0, NEAR + 0.17, -0.67, 4, 0.15, 0.28, 0.72, stones, whole=True)
    for j in range(4):  # its left side, going away
        for i in range(24):
            s.use(stones[(i + j) % 2]).box((LEFT + 0.16, NEAR + 0.3 + 0.6 * i + 0.3 * (j % 2), -0.67 + 0.15 * (j + 0.5)), (0.28, 0.585, 0.138), 0.014)
    shells_on(s, LEFT + 0.05, 5.0, NEAR + 0.028, -0.34, -0.14, 90)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def ripples(x, y, unit, away):
    row = PANEL.horizon + PANEL.focal * (PANEL.eye - LEVEL) / away
    deep = 0.12 + 0.16 * smooth(0.34, 0.66, wn.at(x / 2.4, y, 1.6, 531, 4))
    col = water.depths(deep, SEA)
    road = np.exp(-(((unit - MOON_AT[0]) / (30 + 0.62 * (row - 504))) ** 2))
    glint = smooth(0.50, 0.62, wn.at(unit / 44, row / 2.6, 1.0, 532, 3))
    col = mix(col, rgb(SHINE), road * (0.10 + 0.55 * glint))
    crest = smooth(0.67, 0.72, wn.at(x / 3.2, y, 0.55, 533, 4)) * 0.22
    return col, np.maximum(crest, road * glint * 0.75)


def build(camera, look_only=False):
    landing()
    stand_idol(IDOL, 0.0)
    sea.pour(camera, (4.6, 60.0), LEVEL, ripples, name="night-water", nets=(2.2, 4.5), net="#9fb6ee")
    moonlight()
    return camera
