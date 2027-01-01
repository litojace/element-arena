"""The square itself: six houses round it, the paving, what stands about."""
import trailkit  # noqa: F401
import kit
import model
import numpy as np
import things as map_things
from kinds import LITTLE, THING
from vale import props

from standing import Place, lay_ground, pebbles, pine_half, small_woods, sow
from stonework import paving
from trails_end.ground import END
from trails_end.things import oak

from .ground import GROUND, PAVED, half, road_x
from .houses import HOUSES, build
from .views import PANEL

CAST = (1000, 2540)


def pave(p):
    widest = float(half(20))
    lost = lambda x, y: (0.05 + 0.03 * max(0.0, y - 14)) if abs(x) < half(y) - 0.15 else 0.35 if abs(x) < half(y) + 0.1 else 1.0
    paving(p, "square-paving", 17, PAVED, widest, road_x, lost, size=((0.20, 0.38), (0.19, 0.27)), corner=0.022, gap=0.028)


def houses(p, awake):
    for o in HOUSES:
        x, y, z = p.at(o.unit, o.away)
        # `away` is its front wall's middle; it is built round its own
        kit.stand(build(o, awake), (x - o.deep / 2 * np.sin(o.turn), y + o.deep / 2 * np.cos(o.turn), z - 0.01), 1.0, o.turn, THING)


def plant(p):
    r = p.r
    p.stand(oak, 4, 2925, 17.0, 1.0, 1.0)
    p.stand(map_things.barrel, 1, 800, 7.75, 0.95, 0.4)
    p.stand(map_things.barrel, 2, 868, 7.95, 0.80, 1.4)
    for i, (u, away, k) in enumerate(((765, 12.9, 0.55), (2880, 12.9, 0.55), (1395, 19.9, 0.7), (2240, 20.0, 0.7), (2790, 7.7, 0.42), (235, 7.6, 0.5), (3400, 7.6, 0.55))):
        p.stand(props.bush, i % 3 + 1, u, away, k, i * 1.3)
    pines = ((40, 19.0, 1.15), (560, 23.0, 1.2), (3420, 19.0, 1.2), (3590, 22.0, 1.15))
    for i, (u, away, k) in enumerate(pines):
        p.stand(props.pine, i % 5 + 1, u, away, k, i * 1.1, sink=0.02)
    room = [(u, pine_half(PANEL, a, k)) for u, a, k in pines] + [(o.unit, o.wide * 0.6 * PANEL.focal / o.away) for o in HOUSES]
    small_woods(p, room, CAST)
    for i in range(170):
        if i % 9 == 0:
            cu, ca = float(r.choice((180, 3420)) + r.normal(0, 200)), float(r.uniform(5.0, 13))
        u, away = cu + float(r.normal(0, 100)), ca + float(r.normal(0, 0.3))
        x, y = p.camera.spot(u, away)
        if away < 4.9 or p.ground.Lie([[x]], [[y]]).gap[0, 0] < 0.15 or any(abs(u - o.unit) < o.wide * 0.55 * PANEL.focal / o.away and away > o.away - 0.3 for o in HOUSES):
            continue
        p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.34, 0.55)), float(r.uniform(-0.5, 0.5)), LITTLE)


def grit(many=240):
    r = np.random.default_rng(40)
    for _ in range(many):
        yield float(r.uniform(200, 3400)), float(r.uniform(4.9, 16))


def build_square(camera, look_only, awake):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, END), GROUND)
    bare = [(o.unit, o.away + o.deep * 0.3, o.wide * 0.62) for o in HOUSES] + [(835, 7.8, 0.4)]
    sow(camera, GROUND, bare, count=110_000 if look_only else 380_000, placed=PANEL)
    pebbles(p, grit())
    pave(p)
    houses(p, awake)
    plant(p)
    model.sun()
    model.sky()
    return camera
