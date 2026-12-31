"""The storm's ceiling over Coilworks: rows of thunderheads from overhead down
to the horizon, each heaped cotton on a flat dark foot, lit from inside, blue
in the west and gold in the east, with a seam of dark between."""
import trailkit  # noqa: F401
import cloud_floor
import kit
import numpy as np
from coil_hours import EAST_LIGHT, WEST_LIGHT
from kinds import CLOUDSEA
from lantern_yard.lamps import glow

# Each row, the far ones first: how far, the row its feet lie on, how wide a
# head looks, how strong the light inside; for a horizon on row 504.
STORM = ((96.0, 486, 230, 0.8), (76.0, 418, 420, 0.9), (56.0, 308, 720, 1.0), (40.0, 160, 1050, 0.9), (30.0, 10, 1300, 0.7))
LEFT = ((92.0, 482, 210, 0.35), (74.0, 420, 330, 0.35))           # what is left of it once it is over
SOFT_BUDS = ((7, 0.60), (3, 0.52))
FLAT = 0.62                 # a head's height against its width: a ceiling's, not a tower's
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
    heaps = [cloud_floor.heap(seed + i, 0.42 + 0.16 * (i % 3), SOFT_BUDS) for i in range(6)]
    for away, foot, wide, strong in rows:
        wide *= 0.5 + 0.5 * lower
        k = away / camera.focal
        z = camera.eye + (camera.horizon - foot * lower) * k
        unit = -wide * float(r.uniform(0.2, 0.8))
        while unit < 3600 + wide:
            size = wide * float(r.uniform(0.75, 1.25))
            if r.random() < whole:
                x, y = camera.spot(unit, away + float(r.uniform(-1.5, 1.5)))
                half = size * k / 2
                up = float(r.uniform(-0.05, 0.14)) * size * k
                kit.stand(heaps[int(r.integers(6))], (x, y, z + up), (half, half, half * FLAT * float(r.uniform(0.8, 1.3))), float(r.uniform(-0.5, 0.5)), CLOUDSEA, bool(r.integers(2)))
                colour, much = light_at(unit)
                if much and r.random() < 0.62:
                    glow((x + float(r.uniform(-0.4, 0.4)) * half, y - 0.95 * half, z + up - 0.10 * half), 30 * strong * much * half * half, colour, 0.5 * half)
            unit += size * float(r.uniform(0.42, 0.62))
