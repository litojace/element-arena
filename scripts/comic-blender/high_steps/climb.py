"""The foot of the whole climb (climb-foot): the first flight, up through a
cliff of columns with chestnuts on it, the Terrace over them. Its old wax is a
picture of its own, shut and running."""
import trailkit  # noqa: F401
import kit
import numpy as np
import peaks_ash
from hearth_town import basalt
from kinds import THING
from peaks.props import chestnut_tree
from peaks_hours import DUSK

from . import broad, props
from .views import CLIMB

FLIGHT = broad.Stair(foot=9.8, steps=8, rise=0.145, deep=0.69, half=1.30, lean=340 / 2900, worn=0.62)
FRONT = 10.6
TERRACE = (2060, 34.0, 560, 42)          # across, how far off, how wide it shows, the row of its edge


def across(unit, away):
    return CLIMB.spot(unit, away)[0]


def above():
    """The slope over the cliff, and the Terrace's own."""
    basalt.bench("climb-shelf", across(900, 19.0), across(3320, 19.0), 19.0, 1.66, 2.4, 0.125, 61, 3.0)
    unit, away, wide, row = TERRACE
    top = CLIMB.eye + (CLIMB.horizon - row) * away / CLIMB.focal
    basalt.lantern_terrace(across(unit, away), away, 1.2, wide * away / CLIMB.focal, top, 62, 0.30, 0.05)


def trees():
    for unit, away, tall, seed in ((1240, 12.0, 250, 7), (2960, 12.2, 214, 8)):
        kit.stand(chestnut_tree(seed), (across(unit, away), away, FLIGHT.high - 0.12), tall * away / CLIMB.focal / 1.42, 0.7 * seed, THING)


def build(camera, look_only=False):
    broad.steps(FLIGHT, 63)
    broad.cliff("climb-cliff", FLIGHT, FRONT, (across(-160, 11.0), across(3760, 11.0)), 2.8, 0.125, 64, ends=0.16)
    above()
    trees()
    at = lambda x, y: (x - FLIGHT.middle(y)) / (1.1 + 0.35 * (FRONT - y))
    peaks_ash.ground("climb-ash", 6.6, FRONT + 1.0, lambda x, y, b: np.exp(-np.clip(at(x, y), -5, 5) ** 2) * (0.45 + 0.55 * b), 65)
    props.candles(camera, (1180, 732, 184, 66), (2900, 738, 212, 67), (420, 768, 232, 68))
    props.glass(camera, (3230, 766, 112, 5))
    props.grit(camera, 36, (690, 885), 69, lambda x, y: FLIGHT.beside(x, y) > 1.3 or y < FLIGHT.foot - 0.4)
    DUSK.light()
    return camera
