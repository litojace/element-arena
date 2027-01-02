"""The clouds of fog that drift over Candlewax Peaks, hour by hour: Trail's
End's heaps, high over the cones and the roofs. Each hour has its own, for a
sky that turns from night to dawn never shows the same clouds twice."""
import trailkit  # noqa: F401
import model
from trails_end.cumulus import Flat, cloud, land

# Across and down the picture (its foot), how wide, how many puffs, how flat.
DUSK = ((250, 190, 3.3, 28, 0.60), (910, 120, 2.2, 18, 0.56), (1480, 215, 3.9, 33, 0.62), (2210, 135, 2.7, 22, 0.58), (2820, 200, 3.5, 30, 0.62), (3420, 110, 2.4, 20, 0.56))
NIGHT = ((120, 150, 2.9, 24, 0.58), (760, 225, 3.6, 31, 0.62), (1370, 120, 2.3, 18, 0.55), (2000, 205, 3.2, 27, 0.60), (2630, 130, 3.0, 25, 0.60), (3290, 215, 3.4, 29, 0.62))
DAWN = ((330, 150, 3.6, 31, 0.62), (1010, 90, 2.1, 17, 0.56), (1620, 105, 2.6, 22, 0.58), (2360, 88, 2.3, 18, 0.56), (2990, 160, 3.7, 32, 0.62), (3520, 95, 2.2, 18, 0.55))


def heaps(clouds, seed):
    """Lit from high on the left, as all of the Peaks is."""
    for i, (x, row, wide, many, flat) in enumerate(clouds):
        cloud(seed + i, x / 100, row, wide, many, flat)
    land()
    model.sun(way=(0.62, 0.30, -0.72), energy=1.55, colour="#ffffff", angle=0.06)   # (its colors are the air's own)
    model.sky("#ffffff", 0.20)
    return Flat()
