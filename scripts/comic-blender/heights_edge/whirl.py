"""The slow whirl where lost dreams go down, from straight above
(heights-whirl): four arms of cloud wind in to a dark deep. It stands facing
us; the comic turns it, then lays it down on the clouds. Its light comes from
our side, or its shade would turn with it."""
import math
from dataclasses import replace

import trailkit  # noqa: F401
import kit
import numpy as np
from cloud_floor import heap
from heights import palette as P
from heights_hours import EVENING
from kinds import CLOUDSEA, THING
from kit import Shape, hue
from panel_camera import PanelCamera

AWAY = 40.0
ARMS, STEPS, TURNS = 4, 70, 0.92
VIEW = PanelCamera(horizon=450)


def funnel(r):
    """Down it goes: pale at the rim, plum in the deep."""
    s = Shape("whirl-deep", 1)
    rows = np.linspace(0.98, 0.002, 26)
    ring = lambda k: [(r * k * math.cos(a), AWAY + 0.25 * r * (1.25 - k), VIEW.eye + r * k * math.sin(a)) for a in np.linspace(0, math.tau, 73)]
    for a, b in zip(rows, rows[1:]):
        t = min(1.0, max(0.0, (0.80 - a) / 0.55))
        mix = [round(p + (q - p) * t) for p, q in zip((0xC2, 0xA0, 0xCC), (0x50, 0x40, 0x8C))]
        s.use(hue("#%02x%02x%02x" % tuple(mix), rough=1, mottle=0, worn=0, vary=0)).sheet([ring(a), ring(b)])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(camera, look_only=False):
    r = 450 * AWAY / VIEW.focal
    funnel(r)
    heaps, rnd = [heap(960 + i, 0.25) for i in range(6)], np.random.default_rng(97)
    for i in range(ARMS * STEPS):
        t = (i // ARMS) / (STEPS - 1)
        turn = ((i % ARMS) / ARMS + t * TURNS) * math.tau
        far = r * (0.95 - 0.77 * t) + rnd.normal(0, 0.030) * r * (1.1 - t)
        size = r * (0.150 - 0.112 * t) * rnd.choice((0.5, 0.75, 1.0, 1.3))
        o = kit.stand(heaps[int(rnd.integers(6))], (far * math.cos(turn), AWAY + 0.02 * r, VIEW.eye + far * math.sin(turn)), size, index=CLOUDSEA)
        o.rotation_euler = (math.pi / 2, -turn - math.pi / 2 + 0.25, 0)
    replace(EVENING, sun=((0.30, 0.80, -0.45), 3.0, "#ffd0a0", 0.4)).light(0.8)
    return VIEW
