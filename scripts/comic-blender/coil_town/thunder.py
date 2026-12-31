"""The storm's ceiling over Coilworks: rows of thunderheads from overhead down
to the horizon, each a heap of fog on a level dark foot, lit from inside, blue
in the west and gold in the east, with a seam of dark between."""
import trailkit  # noqa: F401
import bpy
import fog_bank
import numpy as np
from coil_hours import EAST_LIGHT, WEST_LIGHT
from fog_bank import Head
from lantern_yard.lamps import glow

# Each row, the far ones first: how far, the row its feet lie on, how wide a
# head looks, how strong the light inside; for a horizon on row 504.
STORM = ((96.0, 486, 230, 0.8), (76.0, 418, 420, 0.9), (56.0, 308, 720, 1.0), (40.0, 160, 1050, 0.9), (30.0, 10, 1300, 0.7))
LEFT = ((92.0, 482, 210, 0.35), (74.0, 420, 330, 0.35))           # what is left of it once it is over
FLAT = 0.36                 # a head's height against its width: a ceiling's, not a tower's
SEAM = 0.13


def light_at(unit):
    """The light inside a head there: its color and how strong."""
    at = unit / 3600
    return (WEST_LIGHT if at < 0.5 else EAST_LIGHT), min(1.0, max(0.0, abs(at - 0.5) / SEAM - 0.25))


def ceiling(camera, rows=STORM, seed=77, whole=1.0):
    """`whole`: how many of the heads are there, 1 for all. Under a higher
    horizon they lie closer together."""
    lower = camera.horizon / 504
    r = np.random.default_rng(seed)
    for i, (away, foot, wide, strong) in enumerate(rows):
        wide *= 0.5 + 0.5 * lower
        k = away / camera.focal
        z = camera.eye + (camera.horizon - foot * lower) * k
        heads, unit = [], -wide * float(r.uniform(0.2, 0.8))
        while unit < 3600 + wide:
            size = wide * float(r.uniform(0.85, 1.25))
            if r.random() < whole:
                heads.append(Head(unit, size, size * FLAT * float(r.uniform(0.8, 1.3)), 16, seed + 40 * i + len(heads)))
                colour, much = light_at(unit)
                if much and r.random() < 0.62:
                    x, y = camera.spot(unit + float(r.uniform(-0.2, 0.2)) * size, away)
                    half = size * k / 2
                    glow((x, y - 0.62 * half, z + 0.30 * half), 30 * strong * much * half * half, colour, 0.35 * half)
            unit += size * float(r.uniform(0.42, 0.62))
        fog_bank.stand(f"thunder{i}", camera, away, foot * lower, heads)
    for o in bpy.data.objects:
        if o.type == "LIGHT":  # one sees the cloud it lights, not the light
            o.visible_camera = False
