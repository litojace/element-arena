"""Clouds of fair weather adrift in a sky, of fog (fog.py): heaped on a level
foot, facing us. Their layer is called `clouds`, stands in its place's UPRIGHT
and has an Air whose `sea` holds their three colors."""
import math

import trailkit  # noqa: F401
import fog
import numpy as np
import world_noise as wn

AWAY, LONG = 40.0, 58.0  # how far off they stand; one cloud length, in the picture's units
WIDE, SIDE = 3600, 2048  # what the map covers, square, and its points


def heaped(clouds, foot):
    """How far each point stands out to us, in cloud lengths. `clouds`: across
    and down the picture where the foot's middle lies, how wide, how many
    puffs, how high for their width. The map's foot lies at the row `foot`."""
    y, x = np.mgrid[0:SIDE, 0:SIDE].astype(np.float32) * (WIDE / SIDE)
    out = np.full((SIDE, SIDE), -3.0, np.float32)
    uneven = (wn.at(x / 46, y / 60, 1.0, 1290, 3) - 0.5) * 9
    for i, (across, row, wide, puffs, high) in enumerate(clouds):
        r, base, one = np.random.default_rng(1300 + i), foot - row, np.full((SIDE, SIDE), -3.0 * LONG, np.float32)
        lean = r.uniform(-0.25, 0.25)
        low = [(-1 + 2 * (k + 0.5) / 9, 0.0) for k in range(9)]
        for u, up in low + [(r.normal(0, 0.36), r.uniform(0.2, 1.0)) for _ in range(puffs)]:
            u = float(np.clip(u, -0.92, 0.92))
            full = math.cos((u - lean * (1 - abs(u))) * math.pi / 2) ** 0.8
            q = (0.05 + 0.095 * full) * wide * r.uniform(0.85, 1.15)
            d = np.hypot(x - across - u * wide * 0.46, (y - base - q * 0.6 - up * full * 0.32 * high * wide) / 0.9)
            near = 0.17 * wide * full * (1 - 0.55 * up)  # its belly comes further out to us than its top and its ends
            one = np.maximum(one, np.where(d < q, np.sqrt(np.maximum(q * q - d * d, 0)) + near * np.clip((q - d) / (0.6 * q), 0, 1), q - d))
        out = np.maximum(out, np.minimum(one, (y - base - uneven) * 2.0) / LONG)  # a foot nearly level
    return out


def lay(camera, clouds, foot=450, soft=0.42, much=0.30, vapor=fog.Vapor()):
    k = AWAY / camera.focal
    room = fog.Room(long=LONG * k, reach=WIDE / LONG)
    half, deep = WIDE / 2 * k, max(wide for _, _, wide, *_ in clouds) * 0.45 * k
    o = fog.stand("fair", fog.picture("fair", heaped(clouds, foot)), room, (-half, 0, 0, half, foot * k, deep), 1400, soft, much, vapor)
    o.location, o.rotation_euler = (0, AWAY, camera.eye - (foot - camera.horizon) * k), (math.pi / 2, 0, 0)
