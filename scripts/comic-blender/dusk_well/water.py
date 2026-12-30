"""Salt water: brimming in the well, down its stones, and off along the road,
holding the evening's light."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING, WATER
from noise import mix, rgb, smooth, to_linear

import world_noise as wn
from standing import faces_of
from trails_end.things import well

from .ground import GROUND, WELL_X, WELL_Y, off_the_water

F = np.float32
WELL_SIZE = 0.80


def wet_glass():
    m = kit.D.materials.new("evening-water")
    n = kit.Nodes(m)
    n.set("Base Color", n.add("Attribute", attribute_name="tint").outputs[0])
    n.set("Roughness", 0.12)
    n.set("Specular IOR Level", 0.6)
    return m


def colour_of(x, y, off):
    net = 1 - np.abs(2 * wn.at(x, y * 1.8, 0.30, 47, 3) - 1)
    shine = smooth(0.52, 0.66, wn.at(x * 0.35, y * 3.0, 0.24, 48, 3))
    west = smooth(2.5, -4.5, x)
    col = mix(rgb("#4f9db4"), rgb("#8fd0d6"), net)
    col = mix(col, rgb("#ffd79a"), shine * (0.35 + 0.55 * west))
    foam = smooth(-0.055, -0.012, off + (wn.at(x, y, 0.09, 49, 3) - 0.5) * 0.06)
    return np.clip(mix(col, rgb("#fbf3e4"), foam * 0.85), 0, 1)


def stream():
    """A sheet over all of the road's far side; what isn't water is left out."""
    x, y = np.meshgrid(np.linspace(-7.5, WELL_X + 1.3, 2600, dtype=F), np.linspace(7.3, 9.6, 620, dtype=F))
    off = off_the_water(x, y)
    z = GROUND.heights(x, y) + 0.030 + 0.004 * np.sin(x * 9 + y * 23)
    z = np.where(off < 0.02, z, z - 0.06)
    faces = faces_of(x.shape)
    faces = faces[(off.reshape(-1)[faces] < 0.03).any(1)]
    me = kit.raw_mesh("stream", np.stack([x, y, z], -1).reshape(-1, 3), faces, wet_glass(), to_linear(colour_of(x, y, off)).reshape(-1, 3))
    kit.stand(me, (0, 0, 0), index=WATER)


def overflow(s):
    """What runs over the rim and down between the stones, in tongues."""
    sea = kit.hue("#8fcfd4", second="#5fa9bb", rough=0.12, worn=0, mottle=0.3, grain=9)
    foam = kit.hue("#f8f3e6", worn=0, mottle=0)
    s.use(sea).lathe([(0.34, 0.475), (0.01, 0.478)], 40, close=False)
    for i in range(15):
        a = math.pi * (1.0 + (i + 0.5) / 15) + s.rnd.uniform(-0.05, 0.05)
        wide = s.rnd.uniform(0.018, 0.045)
        long = 0.50 if s.rnd.random() < 0.65 else s.rnd.uniform(0.22, 0.36)
        at = lambda r, z: (r * math.cos(a), r * math.sin(a), z)
        s.use(sea).tube([at(0.33, 0.480), at(0.45, 0.498), at(0.520, 0.478), at(0.522, 0.42), at(0.482, 0.36), at(0.478, 0.50 - long * 0.8), at(0.485, 0.50 - long)], [wide, wide, wide, wide * 0.9, wide * 0.9, wide, wide * 1.15], 8)
        s.use(foam)
        for _ in range(3):
            s.ball(at(0.50 + s.rnd.uniform(-0.01, 0.03), 0.50 - long + s.rnd.uniform(-0.01, 0.05)), s.rnd.uniform(0.012, 0.024), n=2)


def brimming_well(p):
    x, y, z = p.on(WELL_X, WELL_Y)
    kit.stand(well(1), (x, y, z), WELL_SIZE, -0.10, THING)
    s = kit.Shape("overflow", 18)
    overflow(s)
    kit.stand(s.mesh(), (x, y, z), WELL_SIZE, 0.0, WATER)
