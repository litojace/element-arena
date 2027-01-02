"""The lily pond from high over it: the bank behind where you stand, still
water in the full Glare, the avenue's glass beyond the hedge
(mirror-garden-pond)."""
import trailkit  # noqa: F401
import kit
import still_water
from glass_town.long_roof import Vault
from kinds import LITTLE, THING
from kit import Shape, hue

from promenade_hours import GARDEN

from . import ground, hedges, lilies
from .far import PANES
from .pool import Pool
from .views import ABOVE

POOL = Pool(ABOVE, 1800, 640, 1560, 296, rim=46, slant=1.0)
WALK = 96                                    # how wide the gravel runs round it
PADS = ((640, 560, 9, 250, 78), (900, 790, 8, 230, 71), (2760, 540, 9, 260, 80), (2900, 760, 9, 240, 74), (1620, 440, 5, 200, 62))
# The pads nearest the eye, a picture of their own (pads.py), short of the lip:
# across, the row, the radius (picture units), a flower on it or not.
NEAR = ((650, 818, 56, False), (812, 840, 58, True), (1000, 858, 62, False), (1164, 878, 44, True), (2436, 876, 48, False), (2596, 856, 64, True), (2780, 842, 58, False), (2946, 816, 54, True))
BEDS = (250, 620, 1010, 2620, 3010, 3380)


def walk():
    """Gravel hugging the lip: a ring of it."""
    import numpy as np
    turn = np.linspace(0, 2 * np.pi, 361)
    s = Shape("round-walk").use(ground.raked())
    rows = []
    for grow in (20, 46, 46 + WALK):
        unit, row = POOL.seen(turn, 1.0, grow)
        x, y = POOL.ground(unit, row, 0.006)
        rows.append([(float(a), float(b), 0.006) for a, b in zip(x, y)])
    s.sheet(rows, smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def roofs():
    """The avenue's eaves and the first panes of its vault, along the top."""
    vault, g, s = Vault(ABOVE, eaves=74, ridge=-150, near=13.85, deep=1.2), Shape("near-roof", 4), Shape("near-ribs", 4)
    vault.panes(g, lambda i, j: hue(PANES[g.rnd.randrange(4)], second="#f4f6ea", rough=0.16, glow=0.16, mottle=0.10, grain=3, bump=0.0, worn=0, vary=0))
    vault.ribs(s)
    kit.stand(g.mesh(), (0, 0, 0), index=LITTLE)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(camera, look_only=False):
    ground.lawn(ABOVE, 980, -260, 300)
    walk()
    roofs()
    hedges.wall(ABOVE, -300, 3900, 178, 62, deep=0.4, seed=85)
    for i, unit in enumerate(BEDS):
        hedges.bed(ABOVE, unit - 125, unit + 125, 226, 44, 46, r=10, seed=20 + i)
    POOL.water(body="#4fa6b6", light="#f2fffb", most=0.30, waves=0.10)
    POOL.lip()
    lilies.drifts(POOL, PADS, lambda row, r: 34 + r * 38, flat=1.5, taken=[pad[:3] for pad in NEAR])
    GARDEN.light()
    still_water.reflect_sky(ABOVE, GARDEN.sky, 1.0, band=(0.55, 1.0))
    return camera
