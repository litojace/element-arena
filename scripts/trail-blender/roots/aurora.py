"""The seven Keepers' bands over the Vale: curtains of light that reach for one
place in the sky, and once First Tussle is won meet there in the eighth
note's green."""
import math

import numpy as np

import kit
from camera import FAR, UNIT
from kinds import GLASS
from noise import wave

from . import palette as P

F = np.float32
AWAY = 58.0
# Each band: its note, where it starts (x, row), how it bends, where it ends
# before they meet, how tall its rays stand.
MEET = (1120, 74)
BANDS = ((3, (-120, 116), 30, (760, 96), 120), (0, (-120, 176), 34, (820, 120), 90), (1, (-120, 236), 44, (880, 142), 100), (4, (240, 268), 30, (920, 176), 70),
         (2, (3720, 70), 26, (1720, 92), 120), (6, (3720, 150), 40, (1600, 124), 100), (5, (3720, 224), 52, (1540, 158), 90))


def _curtain(name, colour, power):
    """Rays: bright at their foot, drawn out and gone at their top."""
    m = kit.D.materials.new(name)
    n = kit.Nodes(m)
    at = n.add("SeparateXYZ", {0: n.add("Attribute", attribute_name="tint").outputs["Vector"]})
    along, up, end = at.outputs
    ray = n.add("TexNoise", {"Vector": n.add("CombineXYZ", {0: n.math("MULTIPLY", along, 1.0), 1: n.math("MULTIPLY", up, 0.35)}).outputs[0], "Scale": 2.4, "Detail": 4}).outputs[0]
    foot = n.ramp(up, 0.0, 0.10, 0, 1)
    fade = n.math("POWER", n.math("SUBTRACT", 1.0, up), 1.5)
    a = n.math("MULTIPLY", n.math("MULTIPLY", foot, fade), n.math("MULTIPLY", end, n.ramp(ray, 0.34, 0.66, 0.35, 1.0)))
    n.set("Base Color", (0, 0, 0, 1))
    n.set("Specular IOR Level", 0.0)
    n.set("Emission Color", kit.linear(colour))
    n.set("Emission Strength", 1.0)
    n.set("Alpha", n.math("MULTIPLY", a, power))
    return m


def _band(i, note, start, bend, stop, tall, met):
    end = MEET if met else stop
    u = np.linspace(0, 1, 160, dtype=F)
    x = start[0] + (end[0] - start[0]) * u
    row = start[1] + (end[1] - start[1]) * u ** (1.6 if met else 1.0) + bend * wave(u * 10, 850 + i, 7.0) * (1 - u ** 3 * met)
    soft = np.minimum(1, u * 6) * (np.minimum(1, (1 - u) * 7) if met else np.minimum(1, (1 - u) * 2.6))
    y = AWAY + i * 0.3
    z = (FAR.row(y) - row) / UNIT / FAR.cos
    high = tall / UNIT / FAR.cos * (1.0 - 0.9 * u ** 2 * met)
    co, tint = [], []
    for j in range(12):
        v = j / 11
        co.append(np.stack([x / UNIT + 0.25 * v, np.full_like(x, y), z + high * v], -1))
        tint.append(np.stack([x / UNIT, np.full_like(x, v), soft, np.ones_like(x)], -1))
    k = np.arange(11)[:, None] * 160 + np.arange(159)[None]
    faces = np.stack([k, k + 1, k + 161, k + 160], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh(f"band{i}", np.concatenate(co).astype(F), faces, _curtain(f"band{i}", P.NOTES[note], 0.62), np.concatenate(tint).astype(F)), (0, 0, 0), index=GLASS).visible_shadow = False


def _meeting():
    """Where they meet: a green star of rays."""
    n, y = 97, AWAY - 1
    a = np.linspace(0, math.tau, n, dtype=F)
    at = (MEET[0] / UNIT, (FAR.row(y) - MEET[1]) / UNIT / FAR.cos)
    co, tint = [], []
    for j in range(10):
        v = j / 9
        r = 1.35 * v
        co.append(np.stack([at[0] + r * 1.5 * np.cos(a), np.full_like(a, y), at[1] + r * np.sin(a)], -1))
        tint.append(np.stack([np.abs(a - math.pi) * 5, np.full_like(a, 0.10 + 0.9 * v), np.ones_like(a), np.ones_like(a)], -1))
    k = np.arange(9)[:, None] * n + np.arange(n - 1)[None]
    faces = np.stack([k, k + 1, k + n + 1, k + n], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh("meeting", np.concatenate(co).astype(F), faces, _curtain("meeting", "#c9ffb8", 0.95), np.concatenate(tint).astype(F)), (0, 0, 0), index=GLASS).visible_shadow = False


def bands(met):
    for i, b in enumerate(BANDS):
        _band(i, *b, met)
    if met:
        _meeting()
