"""The road by the well, where they say goodbye (scenery/paint/dusk-well.ts):
pines and the signpost west, the well brimming east of the cast, an oak and
small farmhouses beyond."""
import trailkit  # noqa: F401
import numpy as np
from kinds import LITTLE
from vale import props

from standing import Place, lay_ground, pebbles, pine_half, small_woods, sow
from trails_end.ground import END
from trails_end.things import farmhouse, oak

from .ground import FAR, GROUND, NEAR, WELL, off_the_water
from .light import dusk
from .views import PANEL
from .water import brimming_well, stream

CAST = (1000, 2300)


def plant(p):
    r = p.r
    pines = ((262, 10.6, 0.98), (846, 13.0, 0.95), (60, 13.6, 1.1), (3520, 12.6, 1.1))
    for i, (u, away, k) in enumerate(pines):
        p.stand(props.pine, i % 5 + 1, u, away, k, i * 1.1, sink=0.02)
    p.stand(oak, 4, 2830, 13.6, 1.0, 0.6)
    p.stand(props.signpost, 1, 1044, 8.95, 0.62, 0.05)
    small_woods(p, [(u, pine_half(PANEL, a, k)) for u, a, k in pines] + [(1044, 60), (2394, 130), (2830, 200)], (900, 2540))
    for i, (u, away, k) in enumerate(((3085, 24, 1.0), (3215, 25.5, 1.0), (3350, 23.5, 1.0))):
        p.stand(farmhouse, i, u, away, k, (-0.2, 0.1, -0.1)[i])
    for i, (u, away, k) in enumerate(((1130, 9.6, 0.45), (560, 9.9, 0.7), (2640, 10.4, 0.7), (3220, 9.9, 0.8), (1500, 19, 1.0), (2060, 22, 1.2))):
        p.stand(props.bush, i % 3 + 1, u, away, k, i * 1.4)
    for i, (u, away, k) in enumerate(((3096, 8.75, 0.45), (2660, 8.85, 0.3), (420, 8.9, 0.45), (3330, 5.6, 0.36))):
        p.stand(props.rock, i % 5 + 1, u, away, k, i * 0.8)
    for i in range(170):
        if i % 9 == 0:
            cu, ca = float(r.uniform(0, 3600)), float(r.choice((r.uniform(4.9, 5.4), r.uniform(9.2, 15))))
        u, away = cu + float(r.normal(0, 110)), ca + float(r.normal(0, 0.25))
        x, y = p.camera.spot(u, away)
        if away < 4.9 or p.ground.Lie([[x]], [[y]]).gap[0, 0] < 0.2 or off_the_water([[x]], [[y]])[0, 0] < 0.1:
            continue
        p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.34, 0.6)), float(r.uniform(-0.5, 0.5)), LITTLE)


def grit(many=420):
    r = np.random.default_rng(43)
    for _ in range(many):
        u, away = float(r.uniform(0, 3600)), float(r.uniform(NEAR - 0.1, FAR + 0.1))
        if off_the_water(*[[[v]] for v in PANEL.spot(u, away)])[0, 0] > 0.06:
            yield u, away


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, END), GROUND)
    sow(camera, GROUND, [(*WELL, 0.75), (1044, 8.95, 0.3)], count=120_000 if look_only else 420_000, placed=PANEL)
    pebbles(p, grit())
    brimming_well(p)
    stream()
    plant(p)
    dusk()
    return camera
