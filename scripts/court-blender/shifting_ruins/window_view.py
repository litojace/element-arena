"""What we see through the windows: a clear morning sky, two far hills and a
round tree, soft and pale, painted on a pane behind the frame."""
import courtkit  # noqa: F401
import bpy
import kit
import numpy as np
from kinds import FIRE
from noise import mix, rgb, smooth, to_linear

import world_noise as wn
from game_view import place

FINE = 1.6  # px to a spot of it


def _shining():
    """Seen in its own colors: daylight, whatever the room's lamps do."""
    m = bpy.data.materials.new("window-view")
    n = kit.Nodes(m)
    n.set("Base Color", (0, 0, 0, 1))
    n.set("Specular IOR Level", 0.0)
    n.set("Emission Color", n.add("Attribute", attribute_name="tint").outputs[0])
    n.set("Emission Strength", 1.0)
    return m


def _puff(x, y, spots):
    """Soft round heaps: how much of each spot they cover."""
    far = np.min([np.hypot(x - a, (y - b) * 1.15) / r for a, b, r in spots], 0)
    return far


def painted(x, y, turn):
    """`x`, `y` from 0 to 1 across and down the pane; `turn` picks a side."""
    wide = 2.1
    X, Y = x * wide, y
    sky = mix(rgb("#8fc4ea"), rgb("#dcf0f6"), smooth(-0.1, 0.85, Y))
    puffs = ((0.42, 0.34, 0.13), (0.58, 0.29, 0.17), (0.76, 0.33, 0.13), (0.30, 0.38, 0.08), (1.62, 0.20, 0.09), (1.74, 0.17, 0.11), (1.86, 0.21, 0.08))
    cloud = smooth(1.06, 0.62, _puff(X if turn else wide - X, Y, puffs) + 0.10 * (wn.at(X * 100, Y * 100, 14, 71, 3) - 0.5)) * smooth(0.47, 0.34, Y)
    sky = mix(sky, rgb("#ffffff"), 0.9 * cloud)
    for base, tall, at, tone, low in ((0.80, 0.16, 0.5, "#b9d9c4", "#cfe6cf"), (0.90, 0.13, 1.7, "#9fcb96", "#bddda6")):
        top = base - tall * np.exp(-((X - at) / 0.62) ** 2)
        sky = mix(sky, mix(rgb(tone), rgb(low), smooth(0, 0.3, Y - top)), smooth(-0.008, 0.008, Y - top))
    a = 1.56 if turn else 0.56
    trunk = smooth(0.034, 0.024, np.abs(X - a)) * smooth(0.60, 0.64, Y) * smooth(0.965, 0.95, Y)
    sky = mix(sky, rgb("#9a7556"), trunk)
    heads = tuple((a + dx, 0.52 + dy, r) for dx, dy, r in ((0, 0, 0.19), (-0.17, 0.08, 0.14), (0.18, 0.07, 0.15), (-0.06, -0.13, 0.14), (0.10, -0.10, 0.13)))
    crown = smooth(1.03, 0.97, _puff(X, Y, heads) + 0.07 * (wn.at(X * 100, Y * 100, 5, 17, 2) - 0.5))
    lit = np.clip(0.5 - (X - a) * 0.9 - (Y - 0.5) * 2.0 + 0.55 * (wn.at(X * 100, Y * 100, 9, 5, 3) - 0.5), 0, 1)
    return mix(sky, mix(rgb("#6fa468"), rgb("#a9d08a"), lit), crown)


def pane(name, x0, x1, y, up0, up1, turn):
    across, down = round((x1 - x0) / FINE), round((up1 - up0) / FINE)
    x, v = np.meshgrid(np.linspace(0, 1, across + 1), np.linspace(0, 1, down + 1))
    co = place(x0 + x * (x1 - x0), np.full_like(x, y), up1 - v * (up1 - up0))
    tint = np.concatenate([to_linear(painted(x, v, turn)), np.ones((*x.shape, 1))], -1)
    k = np.arange((down + 1) * (across + 1)).reshape(down + 1, across + 1)
    faces = np.stack([k[1:, :-1], k[1:, 1:], k[:-1, 1:], k[:-1, :-1]], -1).reshape(-1, 4)
    me = kit.raw_mesh(name, np.stack([np.broadcast_to(c, x.shape) for c in co], -1).reshape(-1, 3), faces, _shining(), tint.reshape(-1, 4).astype(np.float32), smooth=False)
    kit.stand(me, (0, 0, 0), index=FIRE).visible_shadow = False
