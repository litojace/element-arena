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
    """A sheet over all of the road's far side: the ground hides it but in the
    bed the water has cut."""
    x, y = np.meshgrid(np.linspace(-7.5, WELL_X + 1.3, 2600, dtype=F), np.linspace(7.1, 9.6, 660, dtype=F))
    z = GROUND.water(x, y) + 0.002 * np.sin(x * 9 + y * 23)
    colour = to_linear(colour_of(x, y, off_the_water(x, y))).reshape(-1, 3)
    me = kit.raw_mesh("stream", np.stack([x, y, z], -1).reshape(-1, 3), faces_of(x.shape), wet_glass(), colour)
    kit.stand(me, (0, 0, 0), index=WATER)


def falling(at):
    """The sea running over the rim and down the stones, in broken sheets:
    clear where it is thin, white in streaks where it breaks."""
    turn, t = np.meshgrid(np.linspace(math.pi * 0.90, math.pi * 2.10, 1100, dtype=F), np.linspace(0, 1, 300, dtype=F))
    # over the rim's top, round its edge, then down the wall to the ground
    path = np.array([(0.33, 0.488), (0.46, 0.500), (0.520, 0.486), (0.530, 0.450), (0.505, 0.400), (0.492, 0.30), (0.498, 0.12), (0.56, -0.02)])
    k = np.linspace(0, 1, len(path))
    r, z = np.interp(t, k, path[:, 0]), np.interp(t, k, path[:, 1])
    streak = wn.at(turn * 0.9, t * 0.10, 0.045, 81, 3)
    r = r + 0.012 * (streak - 0.5)
    reach = 0.42 + 1.25 * smooth(0.36, 0.60, wn.at(turn, np.zeros_like(turn), 0.30, 82, 3))
    gone = (t > reach) | ((wn.at(turn * 1.2, t * 0.35, 0.10, 83, 3) < 0.40) & (t > 0.40))
    white = smooth(0.54, 0.70, streak) * smooth(0.30, 0.55, t) + smooth(0.80, 0.97, t) + smooth(0.06, 0.0, np.abs(t - 0.36)) * 0.4
    col = mix(rgb("#5f9fb6"), rgb("#9ccfd6"), streak)
    col = mix(col, rgb("#ffd9a6"), smooth(0.45, 0.6, wn.at(turn, t * 0.3, 0.09, 84, 2)) * smooth(math.pi * 1.45, math.pi * 1.0, turn) * 0.6)
    col = mix(col, rgb("#fbf6ea"), np.clip(white, 0, 1) * 0.85)
    faces = faces_of(turn.shape)
    faces = faces[~gone.reshape(-1)[faces].any(1)]
    me = kit.raw_mesh("falling", np.stack([r * np.cos(turn), r * np.sin(turn), z], -1).reshape(-1, 3), faces[:, ::-1], wet_glass(), to_linear(np.clip(col, 0, 1)).reshape(-1, 3))
    kit.stand(me, at, WELL_SIZE, 0.0, WATER)


def brimming_well(p):
    x, y, z = p.on(WELL_X, WELL_Y)
    kit.stand(well(1), (x, y, z), WELL_SIZE, -0.10, THING)
    s = kit.Shape("brim", 18)
    s.use(kit.hue("#8fcfd4", second="#5fa9bb", rough=0.12, worn=0, mottle=0.3, grain=9)).lathe([(0.34, 0.484), (0.01, 0.486)], 40, close=False)
    kit.stand(s.mesh(), (x, y, z), WELL_SIZE, 0.0, WATER)
    falling((x, y, z))
