"""The top of a ladder up from the Flats, close to us at the picture's left,
a coil of rope hung on its post (shallows-ladder)."""
import math

import trailkit  # noqa: F401
import kit
from decking import weathered
from kinds import THING
from kit import Shape, timber
from shallows_light import daylight
from things import rope

from .views import PANEL

AWAY = 3.5
POSTS = ((170, 552, 0.042), (420, 590, 0.042))  # across, the row its top shows on, how thick
RUNGS = (764, 880)                              # the rows they show on


def build(camera, look_only=False):
    s = Shape("ladder")
    at = lambda u: PANEL.spot(u, AWAY)[0]
    high = lambda row: PANEL.eye - (row - PANEL.horizon) * AWAY / PANEL.focal
    for u, row, thick in POSTS:
        x, top = at(u), high(row)
        s.use(weathered(0)).tube([(x, AWAY, -0.4), (x, AWAY, top - 0.02)], [thick * 1.04, thick], 24)
        s.use(timber("#d8b98c", "#a5825a", vary=0)).lathe([(thick, top - 0.024), (thick * 0.86, top - 0.004), (thick * 0.3, top)], 24, (x, AWAY, 0))
    for row in RUNGS:
        s.use(timber("#c49a68", vary=0)).box(((at(POSTS[0][0]) + at(POSTS[1][0])) / 2, AWAY - 0.004, high(row)), (at(POSTS[1][0]) - at(POSTS[0][0]) - 0.05, 0.036, 0.034), 0.006)
    x, top, thick = at(POSTS[0][0]), high(POSTS[0][1]), POSTS[0][2]
    s.use(rope("#d2b27e"))
    for k in range(3):
        s.lathe([(thick, top - 0.085 - 0.018 * k), (thick + 0.017, top - 0.094 - 0.018 * k), (thick, top - 0.103 - 0.018 * k)], 24, (x, AWAY, 0), close=False)
    for k in range(5):  # the coil hangs on the lashing, before the post
        wide, long, y = 0.062 + 0.0045 * k, 0.118 + 0.009 * k, AWAY - thick - 0.016 - 0.004 * (k % 2)
        mid = top - 0.098 - long
        s.tube([(x + wide * math.sin(a), y, mid + long * math.cos(a)) for a in [i * math.tau / 40 for i in range(41)]], 0.0085, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    daylight()
    return camera
