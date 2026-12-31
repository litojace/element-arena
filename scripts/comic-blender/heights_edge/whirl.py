"""The slow whirl where lost dreams go down, from straight above
(heights-whirl): four arms of cloud wind in to a dark deep. It stands facing
us; the comic turns it, then lays it down on the clouds. Its light comes from
our side, or its shade would turn with it."""
import math
from dataclasses import replace

import trailkit  # noqa: F401
import cloud_floor
import fog
import kit
import numpy as np
import world_noise as wn
from cloud_floor import heap
from heights import palette as P
from heights_hours import EVENING
from kinds import CLOUDSEA, THING
from kit import Shape, hue
from noise import smooth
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
        mix = [round(p + (q - p) * t) for p, q in zip((0xC2, 0xA0, 0xCC), (0x70, 0x5A, 0xA0))]
        s.use(hue("#%02x%02x%02x" % tuple(mix), rough=1, mottle=0, worn=0, vary=0)).sheet([ring(a), ring(b)])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def spiral(side, reach):
    """How high the four arms stand, on a map whose middle is the deep and
    whose rim lies at 1: heaped where they meet at the rim, streaming thinner
    the nearer they come to it."""
    gy, gx = (np.mgrid[0:side, 0:side].astype(np.float32) / side - 0.5) * reach
    out = np.hypot(gx, gy)
    along = (np.arctan2(gy, gx) / math.tau - TURNS * (0.95 - out) / 0.77) * ARMS
    arm = 0.5 + 0.5 * np.cos(math.tau * along)
    streaks = wn.at(np.mod(along, ARMS), out * 9, 0.30, 97, 3) - 0.5
    puffs = wn.at(gx, gy, 0.16, 98, 4) - 0.5
    deep = smooth(0.80, 0.08, out)
    return (0.62 * (arm - 0.31) + 0.24 - 0.40 * deep + 0.30 * streaks + 0.70 * puffs * (1 - 0.8 * deep)
            - 0.9 * smooth(0.30, 0.10, out) - 1.2 * smooth(0.90, 1.06, out)).astype(np.float32)


def arms_of_fog(r):
    long, reach = 0.22 * r, 2.3 * r
    room, half = fog.Room(long=long, reach=reach / long, tall=0.8), reach / 2
    image = fog.picture("arms", spiral(1024, 2.3))
    o = fog.stand("whirl", image, room, (-half, 0, 0, half, 2 * half, 1.3 * long), 420, 0.45, 0.42)
    o.location, o.rotation_euler = (0, AWAY, VIEW.eye - half), (math.pi / 2, 0, 0)


def build(camera, look_only=False):
    r = 450 * AWAY / VIEW.focal
    funnel(r)
    light = replace(EVENING, sun=((0.30, 0.80, -0.45), 3.0, "#ffd0a0", 0.4))
    if cloud_floor.OF_FOG:
        arms_of_fog(r)
        light.light(0.8)
        return VIEW
    heaps, rnd = [heap(960 + i, 0.25) for i in range(6)], np.random.default_rng(97)
    for i in range(ARMS * STEPS):
        t = (i // ARMS) / (STEPS - 1)
        turn = ((i % ARMS) / ARMS + t * TURNS) * math.tau
        far = r * (0.95 - 0.77 * t) + rnd.normal(0, 0.030) * r * (1.1 - t)
        size = r * (0.150 - 0.112 * t) * rnd.choice((0.5, 0.75, 1.0, 1.3))
        o = kit.stand(heaps[int(rnd.integers(6))], (far * math.cos(turn), AWAY + 0.02 * r, VIEW.eye + far * math.sin(turn)), size, index=CLOUDSEA)
        o.rotation_euler = (math.pi / 2, -turn - math.pi / 2 + 0.25, 0)
    light.light(0.8)
    return VIEW
