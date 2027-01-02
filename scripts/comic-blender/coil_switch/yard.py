"""The Switchyard in the storm, the town behind it out (switchyard)."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coil_sky import roofs
from coil_town import cinders, sheen, switch_lever, track
from coil_town.power import NONE
from coil_works.machines import transformer
from coilworks import palette as P
from coilworks import props
from kinds import LAMP, THING
from kit import Shape
from lantern_yard.lamps import glow

from .tank import tank
from .views import PANEL
from .wagon import boxcar

# Where today's stand (scenery/paint/switchyard.ts): across, the foot's row.
TANK = (1386, 655, 560, 372)                # and how wide its lid, its lid's row: Auralynx sits there
POOLS = ((1000, 800, 150), (2700, 780, 170))
RED, AMBER, BLUE = "#ff5a4a", P.EAST, P.WEST
POSTS = ((940, 600, 300, (None, BLUE)), (2430, 600, 300, (AMBER, None)), (640, 654, 420, (RED, None)), (2960, 654, 420, (None, AMBER)))
SIDES = ((350, 636, False), (3372, 636, True))
WAGONS = ((235, "#a8564a", "#6a3638"), (575, "#76819c", "#4a5068"), (2790, "#b8754a", "#74482f"), (3130, "#5b9a8c", "#376058"))
LINE = 588                                  # the wagons' track
RUNS = (((1000, 551), (-938, 1010)), ((1960, 551), (2372, 1010)), ((2300, 551), (4480, 1010)))


def put(mesh, unit, row, size, back=0.0, **how):
    away = PANEL.away_at(row) + back
    kit.stand(mesh, (*PANEL.spot(unit, away), 0), size, index=THING, **how)
    return away


def big():
    """Gives where its two bushings end."""
    unit, row, wide, lid = TANK
    away = PANEL.away_at(row) + 0.5
    k = wide * (away - 0.5) / PANEL.focal
    top = PANEL.eye + (PANEL.horizon - lid) * (away - 0.5) / PANEL.focal
    mesh, ends = tank(top / k)
    x, y = PANEL.spot(unit, away)
    kit.stand(mesh, (x, y, 0), k, index=THING)
    return [(x + a * k, y + b * k, c * k) for a, b, c in ends]


def sides():
    """The transformer at each side; gives where its last lead ends."""
    mesh, ends = transformer(31), []
    for unit, row, turned in SIDES:
        k = 225 * PANEL.away_at(row) / PANEL.focal / 1.06
        away = put(mesh, unit, row, k, 0.28 * k, mirror=turned)
        x, y = PANEL.spot(unit, away)
        ends.append((x + (-1 if turned else 1) * 0.47 * k, y + 0.10 * k, 1.56 * k))
    return ends


def rails():
    far = PANEL.away_at(LINE)
    half = 1900 * far / PANEL.focal
    track.lay(-half, half, far, 1.5, 5)
    for i, (a, b) in enumerate(RUNS):
        track.across(PANEL, a, b, 1.3, 6 + i)
    k = 330 * far / PANEL.focal
    for i, (unit, colour, dark) in enumerate(WAGONS):
        kit.stand(boxcar(colour, dark, i), (PANEL.spot(unit, far)[0], far, 0.10), k, index=THING)


def posts():
    for i, (unit, row, tall, lamps) in enumerate(POSTS):
        k = tall * PANEL.away_at(row) / PANEL.focal / 1.5
        away = put(props.signal_post(20 + i, (None, None), held=True), unit, row, k)
        x, y = PANEL.spot(unit, away)
        for z, colour in zip((1.39, 1.20), lamps):
            if colour:
                s = Shape("signal-lens", i).use(P.lit(colour, 1.25))
                s.ball((-0.04, -0.082, z), 0.061, (1, 0.35, 1), 3)
                kit.stand(s.mesh(), (x, y, 0), k, index=LAMP)
                glow((x - 0.04 * k, y - 0.3 * k, z * k), 3.0 * k * k, colour, 0.06 * k)


def build(camera, look_only=False):
    cinders.lay(PANEL, POOLS)
    rails()
    posts()
    ends = big()
    s = Shape("yard-wires", 8)
    for a, b, sag in zip(sides(), ends, (0.10, 0.30)):
        track.wire(s, a, b, sag, 0.012)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    put(props.cap_bank(4), 2300, 640, 1.05)
    lever = switch_lever.lever(6)
    for unit, thrown in ((780, False), (2700, True)):
        put(lever, unit, 682, 130 * PANEL.away_at(682) / PANEL.focal / 0.85, mirror=thrown)
    sheen.mirrored(lambda: roofs.town(PANEL, NONE))
    sheen.under(STORM, PANEL)
    return camera
