"""The Gladiators' Camp near us: the practice ring, its rope, striped tents
either side (backdrops/camp.ts names where each stands)."""
import trailkit  # noqa: F401
import model
import numpy as np
import things as map_things
from kinds import LITTLE
from vale import built, props
import kit

from standing import Place, lay_ground, pebbles, pine_half, small_woods, sow
from trails_end.ground import END

from .ground import GROUND
from .things import CAMP_BLUE, CAMP_RED, rope_fence, tent
from .views import PANEL

CAST = (1000, 2540)
TENTS = (  # its color, across, away, its size, turned
    (CAMP_RED, 760, 7.95, 1.02, 0.12), (CAMP_BLUE, 2860, 8.15, 1.0, -0.14),
    (CAMP_RED, 1512, 19.5, 1.05, 0.05), (CAMP_BLUE, 2106, 20.5, 1.05, -0.1),
)
FENCE = tuple((float(u), 10.7 + 0.25 * np.sin(i)) for i, u in enumerate(np.linspace(1060, 2600, 9)))


def arms_rack(seed):
    s = kit.Shape("arms", seed)
    built.rack(s, 1.0, CAMP_BLUE)
    return s.mesh()


def pitch(p):
    for i, (colour, u, away, k, turn) in enumerate(TENTS):
        p.stand(tent(colour), i // 2, u, away, k, turn)
    rope_fence(p, FENCE)
    for i, (u, away, k) in enumerate(((478, 7.6, 0.88), (395, 7.75, 0.76), (440, 7.1, 0.70))):
        p.stand(map_things.barrel, i, u, away, k, 0.4 * i)
    p.stand(arms_rack, 1, 3215, 7.6, 0.80, 0.10)


def plant(p):
    r = p.r
    pines = ((60, 14.0, 1.0), (285, 16.0, 1.1), (3330, 15.0, 1.05), (3560, 14.2, 1.1))
    for i, (u, away, k) in enumerate(pines):
        p.stand(props.pine, i % 5 + 1, u, away, k, float(r.uniform(-3, 3)), sink=0.02)
    taken = [(u, pine_half(PANEL, a, k)) for u, a, k in pines] + [(760, 230), (2860, 230)]
    small_woods(p, taken, CAST)
    for i, (u, away, k) in enumerate(((130, 9.5, 0.9), (1290, 14.5, 0.8), (2370, 15.5, 0.9), (3480, 9.4, 0.9), (1790, 27, 1.4))):
        p.stand(props.bush, i % 3 + 1, u, away, k, float(r.uniform(-3, 3)))
    for i, (u, away, k) in enumerate(((2545, 10.1, 0.36), (260, 8.4, 0.5), (3400, 8.2, 0.4), (1120, 10.3, 0.34))):
        p.stand(props.rock, i % 5 + 1, u, away, k, float(r.uniform(-0.9, 0.9)))
    for i in range(170):
        if i % 9 == 0:
            cu, ca = float(r.uniform(0, 3600)), float(r.uniform(5.0, 16))
        u, away = cu + float(r.normal(0, 110)), ca + float(r.normal(0, 0.3))
        x, y = p.camera.spot(u, away)
        if away < 4.9 or p.ground.Lie([[x]], [[y]]).gap[0, 0] < 0.2:
            continue
        p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.34, 0.6)), float(r.uniform(-0.5, 0.5)), LITTLE)


def grit(many=260):
    r = np.random.default_rng(37)
    for _ in range(many):
        yield float(r.normal(1800, 560)), float(r.uniform(5.2, 10.2))


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, END), GROUND)
    short = [(u, a, 0.75) for _, u, a, *_ in TENTS[:2]] + [(u, a, 1.0) for _, u, a, *_ in TENTS[2:]] + [(440, 7.6, 0.4), (3215, 7.6, 0.4)]
    sow(camera, GROUND, short, count=120_000 if look_only else 420_000, placed=PANEL)
    pebbles(p, grit())
    pitch(p)
    plant(p)
    model.sun()
    model.sky()
    return camera
