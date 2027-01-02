"""The comic's meadow, road and rope fence, with what the taller frame shows
besides: the road's near verge, grass and flowers at our feet, and a pine and
bushes that frame the left side, which the comic's wide panel has no need of."""
import numpy as np
from kinds import LITTLE
from spire_view import mid as comic
from spire_view.views import PANEL
from standing import Place, sow
from trails_end import things
from vale import props

# Across (the comic's units), how far, its size.
PINES = ((1585, 14.2, 1.12), (1745, 20.5, 1.0))
BUSHES = ((1660, 11.9, 0.85), (2890, 11.6, 0.8))
# Flowers in drifts: across, how far, how many.
DRIFTS = ((1700, 4.35, 14), (1980, 4.15, 9), (2330, 4.5, 8), (2660, 4.2, 12), (2980, 4.5, 16), (1830, 9.0, 9), (2520, 9.1, 9), (2120, 12.5, 8), (2760, 13.5, 10))
# The Vale's sheep, out in the meadow beyond the fence: across, how far, its
# size, its turn, whether it grazes.
SHEEP = ((2050, 24.0, 1.0, 0.3, True), (1850, 26.0, 1.0, -0.3, False), (2655, 21.5, 0.95, 0.25, False))


def grazing_sheep(seed):
    return things.sheep(seed, grazing=True)


def plant(p):
    for i, (u, away, k) in enumerate(PINES):
        p.stand(props.pine, i + 2, u, away, k, i * 1.7 + 0.4, sink=0.02)
    for i, (u, away, k) in enumerate(BUSHES):
        p.stand(props.bush, i + 1, u, away, k, i * 1.9)
    for unit, away, many in DRIFTS:
        for _ in range(many):
            u, a = unit + float(p.r.normal(0, 42 * 6 / away)), away + float(p.r.normal(0, 0.16))
            p.stand(props.flowers, int(p.r.integers(1, 5)), u, a, float(p.r.uniform(0.36, 0.6)), float(p.r.uniform(-0.5, 0.5)), LITTLE)
    for i, (u, away, k, turn, grazes) in enumerate(SHEEP):
        p.stand(grazing_sheep if grazes else things.sheep, i + 1, u, away, k, turn, mirror=i == 1)


def build(camera, look_only=False):
    comic.build(camera, look_only)
    plant(Place(PANEL, comic.GROUND))
    # the comic's grass begins further off than this frame does
    sow(camera, comic.GROUND, seed=57, count=3_000 if look_only else 12_000, near=3.5, reach=4.4)
    return camera
