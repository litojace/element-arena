"""Water for a comic panel: the trail maps' (trail-blender/water.py), laid as
fine as the picture is, from near us to as far as it goes."""
import trailkit  # noqa: F401
import kit
import numpy as np
import water
from kinds import WATER
from noise import to_linear

from standing import faces_of

F = np.float32


def pour(camera, reach, level, paint, *, name="sea", rows=700, columns=1500, nets=(2.6, 6.0), net="#dffaf0", rough=0.16, still=0.0):
    """A level sheet from reach[0] to reach[1] away. `paint(x, y, unit, away)`
    gives the water's colour and its foam (0 to 1) at points of the world;
    `unit` is how far across the picture they show."""
    away = np.geomspace(*reach, rows)[:, None].astype(F)
    unit = np.broadcast_to(np.linspace(-500, 4100, columns, dtype=F)[None], (rows, columns))
    x, y = camera.spot(unit, away)
    away = np.broadcast_to(away, unit.shape)
    x, y = np.asarray(x, F), np.broadcast_to(np.asarray(y, F), unit.shape)
    colour, foam = paint(x, y, unit, away)
    tint = np.concatenate([to_linear(np.clip(colour, 0, 1)), np.clip(foam, 0, 1)[..., None]], -1).reshape(-1, 4)
    points = np.stack([x, y, np.full_like(x, level)], -1).reshape(-1, 3)
    me = kit.raw_mesh(name, points, faces_of(x.shape), water._material(name, nets, net, rough, still), tint)
    return kit.stand(me, (0, 0, 0), index=WATER)
