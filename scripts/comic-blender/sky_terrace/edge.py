"""The Terrace's edge by night: the parapet close by, the village's roofs down
the mount's side far below (sky-terrace-edge)."""
import random

import trailkit  # noqa: F401
import kit
import numpy as np
import world_noise as wn
from hearth_town import houses
from kinds import GROUND
from lantern_yard.lamps import glow
from noise import mix, rgb, smooth, to_linear
from peaks import palette as P
from peaks_hours import NIGHT
from snow_peaks import material

from . import deck

FOOT, CANDLES, PIERS = 750, (880, 776, 130, 801), (230, 3370)
# Each row of roofs: how far off, how far under the eye, how many units wide it lies.
ROWS = ((150, 5.7, 1080), (122, 5.5, 1180), (98, 5.2, 1260), (78, 4.95, 1330), (62, 4.6, 1400))
WOODS = (P.WOOD, "#8e463e", "#5c685c", "#585670")
LIT = 0.36  # how many have somebody home


def village(camera):
    r, kinds = random.Random(782), []
    for i in range(8):
        h = houses.House(0, 0, 0, ("honey", "plum", "rust", "slate")[i % 4], WOODS[(i * 3) % 4], i % 3 != 1, 40 + i)
        kinds.append((h, houses.build(h), houses.build(h, True)))
    for away, below, wide in ROWS:
        x = camera.spot(1800 - wide + r.uniform(0, 50), away)[0]
        end = camera.spot(1800 + wide, away)[0]
        while x < end:
            h, dark, lit = r.choice(kinds)
            k, y = r.uniform(0.92, 1.18), away + r.uniform(-3, 3)
            houses.put(h, lit if r.random() < LIT else dark, (x, y, camera.eye - below - 0.5 * ((x / end) ** 2)), k)
            x += k * houses.BUILT * r.uniform(1.10, 1.75)


def lamplight(camera):
    """The lanes between them, warm from every open door."""
    r = random.Random(783)
    for away, below, wide in ROWS:
        for i in range(5):
            unit = 1800 + wide * (-0.8 + 0.4 * i + r.uniform(-0.12, 0.12))
            glow((camera.spot(unit, away)[0], away - 2.6, camera.eye - below + 1.5), 260, "#ff9c48", 0.4)


def mount(camera):
    """The shelf they stand on, and its sides falling away."""
    F = np.float32
    xs, ys = np.linspace(-110, 110, 500, dtype=F), np.linspace(40, 175, 260, dtype=F)
    x, y = np.meshgrid(xs, ys)
    rough = wn.at(x, y, 9.0, 91, 5)
    half = np.interp(y, [a for a, *_ in ROWS][::-1], [camera.spot(1800 + w + 60, a)[0] for a, _, w in ROWS][::-1])
    shelf = camera.eye - np.interp(y, [a for a, *_ in ROWS][::-1], [b for _, b, _ in ROWS][::-1])
    over = np.clip((np.abs(x) - half * (0.96 + 0.1 * rough)) / 9.0, 0, None) + np.clip((y - 158) / 12, 0, None)
    z = shelf - 0.05 - 0.5 * np.clip(np.abs(x) / half, 0, 1) ** 2 - 7 * over ** 0.8 - (rough - 0.5) * 2.4 * np.clip(over, 0, 1)
    col = mix(rgb(P.ASH), rgb(P.BASALT), np.clip(smooth(0.3, 0.7, rough) * 0.6 + np.clip(over, 0, 0.5), 0, 1))
    i = np.arange(x.size).reshape(x.shape)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh("mount", np.stack([x, y, z.astype(F)], -1).reshape(-1, 3), faces, material(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=GROUND)


def build(camera, look_only=False):
    deck.floor(FOOT, circle=False)
    deck.parapet(FOOT, 0.215, 0.66, PIERS)
    deck.candles(CANDLES)
    mount(camera)
    village(camera)
    lamplight(camera)
    NIGHT.light()
    return camera
