"""The landing at the idol's foot by night, its corner to the left of us. The
water past it is the night picture's own (shallows_night): the two move apart,
and the moon's road has to stay under the moon. (`landing` and ENDS.landing in
backdrops/shallows-ground.ts: its left edge from 898 across, 11 up, to 1525, 34
up; its front on 10.)"""
import trailkit  # noqa: F401
import kit
from kinds import LITTLE, PAVING, THING
from kit import hue
from shallows.stonework import ruin

from causeway import stand_idol
from paved import courses
from ruins import wall
from shallows_moon import moonlight
from shallows_wreck.things import shells_on

from .views import PANEL

NEAR, FAR = PANEL.away_at(810), PANEL.away_at(594)
LEFT, RIGHT = -1.98, 15.0
IDOL = (2357, 702, 975)
UNPENNED = 8.2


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


def build(camera, look_only=False):
    landing()
    stand_idol(IDOL, 0.0)
    moonlight()
    return camera
