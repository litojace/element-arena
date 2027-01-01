"""The night's clouds: a low bank of fog along the horizon, behind the ranges
and the Coliseum and under the Keepers' colors, pale where the moon finds it.
The far picture lays them behind its land (air.py, BACKED)."""
import trailkit  # noqa: F401
from trails_end.clouds import Flat
from trails_end.cumulus import cloud, land

from .light import moonrise

# As trails_end/cumulus.py reads them: across, foot, how wide, puffs, how flat.
# None behind the Coliseum: its flags keep the open sky.
CLOUDS = ((650, 412, 2.6, 18, 0.50), (1170, 420, 3.2, 24, 0.42), (1500, 424, 4.2, 38, 0.62),
          (2375, 424, 4.6, 40, 0.62), (2690, 412, 3.0, 24, 0.50))


def build(camera, look_only=False):
    for i, (x, row, wide, many, flat) in enumerate(CLOUDS):
        cloud(i, x / 100, row, wide, many, flat)
    land(height=-13)  # these stand lower than the day's
    moonrise()
    return Flat()
