"""The storm's ceiling over Coilworks: rows of cloud from overhead down to the
horizon, each a heap of small puffs on a level dark foot, with a little light
on its tops, blue in the west and gold in the east, and dark between."""
import trailkit  # noqa: F401
import bpy
import fog_bank
import numpy as np
from coil_hours import EAST_LIGHT, WEST_LIGHT
from fog_bank import Head
from lantern_yard.lamps import glow

# Each row, the far ones first: how far, the row its feet lie on, how wide a
# cloud looks, how many puffs it has; for a horizon on row 504.
STORM = ((96.0, 484, 250, 20), (76.0, 404, 400, 24), (58.0, 292, 600, 30), (44.0, 156, 820, 34), (34.0, 10, 1050, 38))
LEFT = ((92.0, 482, 230, 20), (74.0, 420, 340, 24))               # what is left of it once it is over
FLAT = 0.18                 # how high its puffs are heaped, against its width: more, and they part
SIDES = ((-0.27, WEST_LIGHT), (0.27, EAST_LIGHT))                  # where each storm's own light is, from the middle
SHINE = 8.0
VOXELS = 150                # a cloud is so many wide


def storms(camera, i, away, foot):
    """The two storms' light on a row: each from high over its own side."""
    k = away / camera.focal
    for at, colour in SIDES:
        x, y = camera.spot(1800 + at * 3600, away)
        glow((x, y + 120 * k, camera.eye + (camera.horizon - foot + 900) * k), SHINE * away * away, colour, 200 * k)


def ceiling(camera, rows=STORM, seed=77, whole=1.0):
    """`whole`: how many of the clouds are there, 1 for all. Under a higher
    horizon they lie closer together."""
    lower = camera.horizon / 504
    r = np.random.default_rng(seed)
    for i, (away, foot, wide, many) in enumerate(rows):
        wide *= 0.5 + 0.5 * lower
        heads, unit = [], -wide * float(r.uniform(0.2, 0.8))
        while unit < 3600 + wide:
            size = wide * float(r.uniform(0.8, 1.3))
            if r.random() < whole:
                heads.append(Head(unit, size, size * FLAT * float(r.uniform(0.75, 1.3)), many, seed + 40 * i + len(heads)))
            unit += size * float(r.uniform(0.50, 0.74))
        fog_bank.stand(f"thunder{i}", camera, away, foot * lower, heads, billow=0.15, soft=0.5, much=0.50, great=1.0, fine=max(fog_bank.FINE, wide / VOXELS))
        storms(camera, i, away, foot * lower)
    for o in bpy.data.objects:
        if o.type == "LIGHT":  # one sees the cloud it lights, not the light
            o.visible_camera = False
