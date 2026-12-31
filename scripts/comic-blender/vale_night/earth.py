"""The earth out of that hole, thrown to its near side: a low bank along the
edge, and a heap at each end where one of the two dug. Whoever jumps in goes
down behind it."""


import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, THING
from noise import mix, rgb, smooth, to_linear
from vale import palette as P

import world_noise as wn
from pit import THROWN
from standing import earth, faces_of

from .hole import AWAY, LONG, UNIT
from .light import moonrise

BANK = 0.32                                     # how far before the hole's edge it lies
# Heaps: across and toward us from the bank's middle, how wide, how tall.
HEAPS = ((-0.66, 0.02, 0.36, 0.27), (0.72, -0.04, 0.32, 0.21), (-0.28, 0.05, 0.26, 0.10), (0.40, 0.04, 0.28, 0.09))
HALF, DEEP = 1.42, 0.62                         # the sheet it is made of


def heights(x, y):
    """Loose earth: round tops, sides at the angle it slides to."""
    along = smooth(1.05, 0.65, np.abs(x))
    z = 0.095 * along * np.exp(-((y / 0.21) ** 2))
    for cx, cy, wide, tall in HEAPS:
        d = np.hypot((x - cx) / wide, (y - cy) / (wide * 0.8))
        z = np.hypot(z, tall * smooth(1.35, 0.0, d))
    lump = wn.at(x + 7, y, 0.22, 91, 5) - 0.5
    fine = wn.at(x + 7, y, 0.05, 92, 3) - 0.5
    return z + (lump * 0.10 + fine * 0.04) * smooth(0.0, 0.12, z) - 0.012


def clods(s, r, many=110):
    """Lumps on it, and what rolled off: small, half sunk."""
    kinds = [kit.hue(a, second=b, grain=24, bump=0.5, worn=0.2, vary=0) for a, b in THROWN]
    for i in range(many):
        x, y = float(r.uniform(-1.05, 1.05)), float(np.clip(r.normal(-0.02, 0.18), -0.27, 0.27))
        size = float(0.008 + 0.024 * r.random() ** 3)
        z = float(heights(np.array([[x]]), np.array([[y]]))[0, 0])
        s.use(kinds[i % 2]).ball((x, y, max(z, 0) + size * 0.25), size, (1.2, 1, 0.8), 2, 0.4)


def build(camera, look_only=False):
    cx, cy = camera.spot(UNIT, AWAY - LONG - BANK)
    x, y = np.meshgrid(np.linspace(-HALF, HALF, 900), np.linspace(DEEP, -DEEP, 420))
    z, fine = heights(x, y), wn.at(x, y, 0.06, 93, 3)
    dug = mix(rgb("#b98754"), rgb("#936843"), smooth(0.35, 0.65, wn.at(x, y, 0.3, 94, 4)))
    colour = mix(mix(rgb(P.ROAD), rgb(P.ROAD_LIT), fine), dug, smooth(0.0, 0.05, z))
    # only what is heaped shows: the rest of the sheet lies under the road
    keep = smooth(0.0, 0.02, z + 0.008)
    faces = faces_of(x.shape)[:, ::-1]
    faces = faces[keep.reshape(-1)[faces].min(1) > 0.05]
    kit.stand(kit.raw_mesh("dug-earth", np.stack([x, y, z], -1).reshape(-1, 3), faces, earth(), to_linear(np.clip(colour, 0, 1)).reshape(-1, 3)), (cx, cy, 0), index=GROUND)
    s = kit.Shape("clods", 6)
    clods(s, np.random.default_rng(17))
    kit.stand(s.mesh(), (cx, cy, 0), index=THING)
    moonrise()
    return camera
