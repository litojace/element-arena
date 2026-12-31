"""Salt water: brimming in the well, down its stones, and off along the road,
holding the evening's light."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GLASS, THING, WATER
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


def thin_water():
    """Water one sees the stones through: how much, its colours' fourth says."""
    m = kit.D.materials.new("thin-water")
    n = kit.Nodes(m)
    tint = n.add("Attribute", attribute_name="tint")
    n.set("Base Color", tint.outputs["Color"])
    n.set("Emission Color", tint.outputs["Color"])  # the evening shines through it, in the stones' shade too
    n.set("Emission Strength", 0.30)
    n.set("Alpha", tint.outputs["Alpha"])
    n.set("Roughness", 0.12)
    n.set("Specular IOR Level", 0.6)
    return m


def runs(turn, t):
    """How far inside a run of water a point is, less than 0 outside: a skin
    over the rim, then a few threads, thinner the further they fall."""
    sway = 0.03 * (wn.at(turn, t * 0.6, 0.25, 85, 2) - 0.5)
    threads = wn.at(turn + sway, np.zeros_like(turn), 0.075, 82, 2) - 0.56 - 0.05 * t
    ends = 0.30 + 0.16 * (wn.at(turn, np.zeros_like(turn), 0.05, 87, 2) - 0.5)  # the skin tears off unevenly
    return np.maximum(threads, (ends - t) * 0.5)


def falling(at):
    """The sea running over the rim and down the stones: clear, with a light
    edge, white where it lands."""
    turn, t = np.meshgrid(np.linspace(math.pi * 0.90, math.pi * 2.10, 2200, dtype=F), np.linspace(0, 1, 300, dtype=F))
    # over the rim's top, round its edge, then down the wall to the ground
    path = np.array([(0.33, 0.488), (0.46, 0.500), (0.520, 0.486), (0.524, 0.450), (0.496, 0.400), (0.484, 0.30), (0.488, 0.12), (0.53, -0.02)])
    k = np.linspace(0, 1, len(path))
    r, z = np.interp(t, k, path[:, 0]), np.interp(t, k, path[:, 1])
    inside = runs(turn, t)
    edge = smooth(0.0, 0.008, inside) * smooth(0.034, 0.012, inside)
    streak = smooth(0.60, 0.72, wn.at(turn, t * 0.12, 0.028, 81, 3))
    lands = smooth(0.86, 0.98, t)
    col = mix(rgb("#a9dbe0"), rgb("#ffe2bd"), smooth(math.pi * 1.5, math.pi, turn) * 0.7)
    col = mix(col, rgb("#fdf8ee"), np.clip(edge + 0.7 * streak + lands, 0, 1))
    shown = smooth(0.0, 0.006, inside) * np.clip(0.26 + 0.52 * edge + 0.34 * streak + 0.5 * lands, 0, 0.92)
    faces = faces_of(turn.shape)
    faces = faces[(inside > 0).reshape(-1)[faces].any(1)]
    tint = np.concatenate([to_linear(np.clip(col, 0, 1)).reshape(-1, 3), shown.reshape(-1, 1)], 1)
    me = kit.raw_mesh("falling", np.stack([r * np.cos(turn), r * np.sin(turn), z], -1).reshape(-1, 3), faces[:, ::-1], thin_water(), tint)
    kit.stand(me, at, WELL_SIZE, 0.0, GLASS)
    splash(at)


def splash(at):
    """Foam where each thread lands, and a few drops thrown up."""
    foam = kit.D.materials.new("splash")
    n = kit.Nodes(foam)
    for name in ("Base Color", "Emission Color"):
        n.set(name, kit.linear("#fdf6ea"))
    n.set("Emission Strength", 0.35)
    n.set("Roughness", 0.6)
    s = kit.Shape("splash", 86)
    s.use(foam)
    turns = np.linspace(math.pi * 0.95, math.pi * 2.05, 130, dtype=F)
    for turn, inside in zip(turns, runs(turns, np.ones_like(turns))):
        if inside <= 0:
            continue
        put = lambda r, z: (r * math.cos(turn), r * math.sin(turn), z)
        for _ in range(3):
            s.ball(put(0.555 + s.rnd.uniform(-0.03, 0.05), 0.0), s.rnd.uniform(0.010, 0.022), (1.9, 1.3, 0.35), 2)
        if s.rnd.random() < 0.5:
            s.ball(put(0.56 + s.rnd.uniform(0, 0.07), s.rnd.uniform(0.02, 0.08)), s.rnd.uniform(0.003, 0.006), (1, 1, 1.3), 2)
    kit.stand(s.mesh(), at, WELL_SIZE, 0.0, GLASS)  # no pen round drops this small


def brimming_well(p):
    x, y, z = p.on(WELL_X, WELL_Y)
    kit.stand(well(1), (x, y, z), WELL_SIZE, -0.10, THING)
    s = kit.Shape("brim", 18)
    s.use(kit.hue("#8fcfd4", second="#5fa9bb", rough=0.12, worn=0, mottle=0.3, grain=9)).lathe([(0.34, 0.484), (0.01, 0.486)], 40, close=False)
    kit.stand(s.mesh(), (x, y, z), WELL_SIZE, 0.0, WATER)
    falling((x, y, z))
