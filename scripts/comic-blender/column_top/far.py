"""The Vale spread out below: its fields, the road winding to the Coliseum
right there, the camp's tents, small farms, the red mesas round it all."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from vale import props

from camp.things import CAMP_BLUE, CAMP_RED, tent
from far_land import Horizon, Land, daylight, furnish
from stonework import broken_column, column
from trails_end.things import farmhouse, windmill

from .views import PANEL

BOWL = (2140, 13.2, 0.92)


def road_x(y):
    """From under us to the Coliseum's gate."""
    y = np.asarray(y)
    end = PANEL.spot(*BOWL[:2])
    t = np.clip((end[1] - 2.0 - y) / 4.5, -0.4, 1.3)
    return end[0] - 1.15 - 2.6 * t + 0.55 * np.sin(t * 5.0)


def off_the_road(x, y):
    end = PANEL.spot(*BOWL[:2])
    return np.where(y < end[1] - 1.7, np.abs(x - road_x(y)) - 0.17, 9.0)


# The mesa at 2700 stays low: a cloud of the panel drifts over it.
HORIZON = Horizon(
    mesas=((250, 27.0, 5.6, 2.4, 5.2), (1050, 34.0, 2.2, 1.5, 4.9), (3420, 26.0, 5.0, 2.4, 5.3), (2700, 35.0, 2.8, 1.6, 3.5)),
    amber=((420, 26.5, 2.0), (3240, 25.6, 2.0)),
    coliseum=BOWL,
    clear=((1500, 2700),),
    ranges=((41.0, 4.4, 3.0), (50.0, 6.2, 3.5), (58.0, 7.6, 3.5)),
    fields=True,
    road=off_the_road,
)


def small_things(land):
    """Farms, tents, columns and trees, each as small as it looks from here."""
    r = np.random.default_rng(231)
    at = lambda u, away: land.on(*PANEL.spot(u, away))
    trees = [props.pine(80 + i) for i in range(3)]
    taken = []
    for name, make, spots in (
        ("farm", farmhouse, ((560, 14.6, 0.62), (760, 16.4, 0.60), (3020, 15.6, 0.60), (3420, 14.8, 0.64), (1330, 19.5, 0.6))),
        ("camp", tent(CAMP_RED), ((3050, 13.0, 0.36), (3290, 13.6, 0.36))), ("camp-blue", tent(CAMP_BLUE), ((3180, 12.4, 0.36),)),
        ("columns", column, ((950, 12.0, 0.36), (1130, 13.0, 0.36), (1010, 14.2, 0.36))), ("broken", broken_column, ((1240, 12.2, 0.36), (830, 13.2, 0.36))),
        ("mill", windmill, ((330, 17.5, 0.8),)),
    ):
        for i, (u, away, k) in enumerate(spots):
            kit.stand(make(i % 3 + 1), at(u, away), k, float(r.uniform(-0.4, 0.4)), THING)
            taken.append((u, away))
    for i in range(280):
        if i % 12 == 0:
            cu, ca = float(r.uniform(-200, 3800)), float(r.uniform(10.2, 24))
        u, away = cu + float(r.normal(0, 60)), ca + float(r.normal(0, 0.35))
        x, y = PANEL.spot(u, away)
        near_bowl = math.hypot(x - land.lair[0], y - land.lair[1]) < 3.0
        if away < 9.6 or near_bowl or off_the_road(np.array(x), np.array(y)) < 0.25 or any(abs(u - v) < 110 and abs(away - a) < 1.0 for v, a in taken) or (1700 < u < 2600 and away < 12):
            continue
        kit.stand(trees[i % 3], land.on(x, y), float(r.uniform(0.24, 0.36)), float(r.uniform(0, 6)), THING)


def build(camera, look_only=False):
    land = Land(PANEL, camera, HORIZON)
    land.lay()
    furnish(land)
    small_things(land)
    daylight()
    return camera


