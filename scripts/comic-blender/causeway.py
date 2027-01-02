"""The cut-stone causeway out to the idol at dusk, as the cast stands on it
(`throne` and `road` in backdrops/shallows-ground.ts: the paving's far edge on
20.5, its near one on 7.5): water behind it, broken columns, the idol on its
steps. A place says where those stand, and where the causeway has fallen in."""
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import PAVING, THING
from kit import hue
from noise import smooth
from shallows.idol import DEEP as IDOL_DEEP, WIDE as IDOL_WIDE, idol
from shallows.stonework import ruin

import still_water
import world_noise as wn
from paved import courses
from ruins import columns, wall
from shallows_dusk import IN_WATER, IN_WATER_STRONG, SUN_AT, dusk
from shallows_sky.views import PANEL

NEAR, FAR = PANEL.away_at(833), PANEL.away_at(714)
LEVEL = -0.22  # the water, below the paving
BODY = "#b9808e"  # its own color, where it is no mirror
COURSES, STONE = 5, 0.95
WALL_FOOT, WALL_COURSES, WALL_HIGH = -0.50, 3, 0.15


@dataclass(frozen=True)
class Causeway:
    """`idol`: across, the row its steps' foot shows on, how wide. `columns`:
    across, the row the water stands round each on, how tall it shows, its
    stones. `gaps`: where the paving is gone, from and to (Blender units)."""
    idol: tuple
    columns: tuple
    gaps: tuple = ()

    def spans(self):
        """What still stands of the paving, from and to."""
        x0, x1 = PANEL.spot(-450, FAR)[0], PANEL.spot(4050, FAR)[0]
        ends = [x0, *(x for gap in self.gaps for x in gap), x1]
        return list(zip(ends[::2], ends[1::2]))


def ripples(place):
    """What catches the light on the water: the sun's road, thin crests, foam
    round what stands in it."""
    feet = [(u, r, t * 0.12 + 26) for u, r, t, _ in place.columns] + [(place.idol[0], place.idol[1] - 4, place.idol[2] * 0.54)]

    def lines(x, y):
        unit, row, _ = PANEL.seen(x, y, LEVEL)
        crest = wn.at(x / 3.2, y, 0.55, 472, 4)
        road = np.exp(-(((unit - SUN_AT[0]) / (50 + 1.7 * (row - 504))) ** 2))
        glint = smooth(0.52, 0.66, wn.at(unit / 44, row / 2.6, 1.0, 473, 3))
        foam = np.maximum(smooth(0.66, 0.72, crest) * 0.35, road * glint * 0.85)
        for u, foot, half in feet:
            d = np.hypot((unit - u) / half, (row - foot) / (half * 0.09 + 5))
            foam = np.maximum(foam, np.exp(-(((d - 1.0) / 0.22) ** 2)) * (0.35 + 0.8 * wn.at(unit / 40, row / 6, 1.0, 474, 3)))
        return np.clip(foam, 0, 1)
    return lines


def paving(place):
    """The courses, broken off unevenly at each gap, and the wall under them."""
    spans, stones = place.spans(), (ruin(0), ruin(1))
    s = kit.Shape("idol-causeway")
    deep = (FAR - NEAR) / COURSES
    for i, (x0, x1) in enumerate(spans):
        if not place.gaps:
            courses(s, x0, x1, NEAR, FAR, COURSES, STONE, stones, gap=0.022, uneven=0.007)
        for j in range(COURSES if place.gaps else 0):
            a = x0 + (s.rnd.uniform(-0.07, 0.05) if i else 0)
            b = x1 + (s.rnd.uniform(-0.05, 0.07) if i < len(spans) - 1 else 0)
            courses(s, a, b, NEAR + deep * j, NEAR + deep * (j + 1), 1, STONE * 0.8, stones, gap=0.022, uneven=0.007, whole=True)
        s.use(hue("#4d4346", worn=0, vary=0)).box(((x0 + x1) / 2, (NEAR + FAR) / 2, -0.055), (x1 - x0 - (0.2 if place.gaps else 0), FAR - NEAR - 0.06, 0.02), 0.002)  # no light between them
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    w = kit.Shape("idol-causeway-wall")
    for y in (NEAR + 0.16, FAR - 0.16):
        for x0, x1 in spans:
            wall(w, x0, x1, y, WALL_FOOT, WALL_COURSES, WALL_HIGH, 0.26, 0.8, stones, whole=bool(place.gaps))
    for x in (x for gap in place.gaps for x in gap):  # the broken ends, from one wall to the other
        side = 1 if any(x == b for _, b in spans) else -1
        for j in range(WALL_COURSES):
            w.use(stones[j % 2]).box((x - side * 0.16, (NEAR + FAR) / 2, WALL_FOOT + WALL_HIGH * (j + 0.5)), (0.26 + w.rnd.uniform(-0.04, 0.04), FAR - NEAR - 0.4, WALL_HIGH - 0.012), 0.014)
    kit.stand(w.mesh(), (0, 0, 0), index=THING)


def stand_idol(at, level):
    """The idol on its steps: across, the row their foot shows on, how wide;
    how high what they stand on is."""
    u, row, wide = at
    away = PANEL.away_at(row, level)
    k = wide / PANEL.focal * away / IDOL_WIDE
    x, y = PANEL.spot(u, away)
    kit.stand(idol(), (x, y + IDOL_DEEP / 2 * k, level - 0.02), k, index=THING)


def build_causeway(camera, place, underfoot=paving):
    """`underfoot`: lays what the cast stands on."""
    underfoot(place)
    stand_idol(place.idol, LEVEL)
    columns(camera, place.columns, LEVEL)
    still_water.lay(camera, (FAR - 0.4 if not place.gaps else 4.6, 60.0), LEVEL, lambda x, y: 1.0, lines=ripples(place), body=BODY, name="idol-water", waves=0.22, most=0.66)
    dusk()
    still_water.reflect_sky(PANEL, IN_WATER, IN_WATER_STRONG)
    return camera
