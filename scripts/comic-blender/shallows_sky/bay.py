"""The open bay behind the Shallows by day: the sea to the horizon, the idol on
its reef, and the trail map's islets, lighthouse and sails far off. Built a
tenth as large and as near as it lies (`PanelCamera.small`)."""
import math
from collections.abc import Callable
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
import numpy as np
import water
from kinds import THING
from noise import mix, rgb, smooth
from shallows import far as trail_far
from shallows import palette as P
from shallows import props
from shallows.idol import WIDE as IDOL_WIDE, idol

import sea
import world_noise as wn
from shallows_light import daylight

from .views import PANEL

SMALL = 0.1


@dataclass(frozen=True)
class Bay:
    """What shows on the sea, each at the row its foot shows on. The idol:
    across, row, how wide (none: it is not out there). Islets: across, row, half as wide, how tall, what
    stands on it (palms, lighthouse or none). Rocks: across, row, half as
    wide, and how tall when it is not by the same rule. Sails: across, row, how tall. All in the picture's units. The hour:
    its light, the water's colours by depth and far out, and across which place
    a low sun or moon lays its road of light."""
    idol: tuple | None
    islets: tuple = ((330, 518, 118, 62, "palms"), (2475, 514, 66, 34, "palms"), (3440, 517, 78, 40, "lighthouse"))
    rocks: tuple = ()
    sails: tuple = ((1270, 516, 34), (3010, 514, 26))
    light: Callable = daylight
    sea: tuple = P.SEA
    deep: str = P.DEEP
    sun_road: float | None = None
    near: float = 1.45  # how near us the water comes (0.47: to the picture's foot)
    crests: float = 0.62  # how strongly its low waves catch the light


def sea_to_the_horizon(camera, bay):
    def paint(x, y, unit, away):
        row = 504 + 2900 * camera.eye / away
        bank = wn.at(unit / 420, row / 17, 1.0, 431, 5)
        col = water.depths(np.clip(0.05 + 0.22 * smooth(600, 514, row) + (bank - 0.5) * 0.26, 0, 1), bay.sea)
        col = mix(col, rgb(bay.deep), smooth(526, 506, row) * 0.6)
        size = 0.25 + smooth(505, 600, row)
        crest = wn.at(unit / 150, row / 5.0, 1.0, 432, 3)
        foam = smooth(0.62, 0.70, crest) * bay.crests * smooth(505, 516, row) * np.clip(size, 0, 1)
        for u, at, wide in shores(bay):
            d = np.hypot((unit - u) / wide, (row - at) / (wide * 0.075 + 3.5))
            foam = np.maximum(foam, np.exp(-(((d - 1.0) / 0.16) ** 2)) * (0.6 + 0.5 * bank))
        if bay.sun_road is not None:
            off = (unit - bay.sun_road) / (26 + 1.5 * (row - 504))
            glint = smooth(0.46, 0.62, wn.at(unit / 34, row / 2.2, 1.0, 433, 3))
            foam = np.maximum(foam, np.exp(-(off ** 2)) * (0.25 + 0.75 * glint))
        return col, foam
    sea.pour(camera, (bay.near, 900.0), 0.0, paint, name="far-sea", rows=900, columns=2000, nets=(2.0, 3.0))


def shores(bay):
    """Where the sea breaks: across, row, how far to each side."""
    if bay.idol:
        u, row, wide = bay.idol
        yield u, row, wide * 0.60
    for u, row, half, *_ in bay.islets + bay.rocks:
        yield u, row, half * 1.12


def rock(half, tall, seed):
    s = kit.Shape("sea-rock", seed).use(props.sea_rock())
    for u, w, h in ((0, 0.62, 1.0), (-0.52, 0.40, 0.55), (0.50, 0.44, 0.66)):
        s.ball((u * half, s.rnd.uniform(-0.1, 0.1) * half, 0), 1, (w * half, w * half * 0.6, h * tall), 4, 0.42)
    return s.mesh()


def put_idol(at, big, idol_at):
    """The idol on its steps, a reef round them."""
    u, row, wide = idol_at
    x, y = at(u, row)
    k = big(wide, row) / IDOL_WIDE
    kit.stand(idol(), (x, y + 1.4 * k, -0.02 * k), k, index=THING)
    r = np.random.default_rng(440)
    for i in range(15):  # the reef it stands on
        a = math.pi * (0.94 + 1.12 * i / 14)
        q = float(r.uniform(0.16, 0.34)) * k
        kit.stand(rock(q * 1.5, q, 60 + i), (x + math.cos(a) * 2.62 * k, y + 1.4 * k + math.sin(a) * 1.95 * k, -0.03 * k), index=THING)


def put_out(camera, bay):
    """Everything that stands in the sea."""
    at = lambda u, row: camera.spot(u, camera.away_at(row))
    big = lambda units, row: units * camera.away_at(row) / camera.focal
    if bay.idol:
        put_idol(at, big, bay.idol)
    for i, (u, row, half, tall, what) in enumerate(bay.islets):
        x, y = at(u, row)
        half, tall = big(half, row), big(tall, row)
        trail_far.islet(i, x, y, half, tall)
        if what == "lighthouse":
            trail_far.lighthouse(x, y, tall * 0.88)
        elif what == "palms":
            trail_far.palms(i, x, y, half, tall)
    for i, (u, row, half, *tall) in enumerate(bay.rocks):
        x, y = at(u, row)
        kit.stand(rock(big(half, row), big(tall[0] if tall else half * 0.42, row), i), (x, y, -0.01), index=THING)
    for i, (u, row, tall) in enumerate(bay.sails):
        trail_far.sail(i, *at(u, row), big(tall, row) / 0.44)


def build_bay(camera, bay):
    small = camera.small(SMALL)
    sea_to_the_horizon(small, bay)
    put_out(PANEL.small(SMALL), bay)
    bay.light()
    return small
