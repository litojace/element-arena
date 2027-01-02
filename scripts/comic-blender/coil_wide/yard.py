"""Before the town: the works' stage on its floor, the tram on its track, and
what the night shift left along it."""
import trailkit  # noqa: F401
import kit
from coil_town import track
from coilworks import palette as P
from coilworks import props, works
from coilworks.depot import tram
from kinds import PAVING, THING
from kit import Shape
from lantern_yard.lamps import glow

from .views import PANEL

STAGE = (2560, 806, 500)                  # its middle, its front's row, how wide
RAIL = 838
POLES = (-40, 940, 1530, 2120, 3010, 3600)
TRAM = 1200
LEFT = ((props.spool, 1610, 802, 0.55, lambda: P.plain("#b8493f")), (props.spool, 1668, 808, 0.45, lambda: P.plain("#4f86ff")), (props.big_transformer, 2100, 804, 0.36, None),
        (props.cap_bank, 3080, 808, 0.60, None), (props.spool, 3190, 808, 0.55, lambda: P.plain("#ffc53d")), (props.big_transformer, 340, 804, 0.36, None))


def stage(live):
    unit, row, wide = STAGE
    away = PANEL.away_at(row)
    k = wide * away / PANEL.focal / (2 * works.STAGE[0])
    x, y = PANEL.spot(unit, away)
    s = Shape("works-stage", 1)
    works.band(s, 0.0, 1.0, 1.16, live, empty=5)     # the sixth chair, as on the works' floor (coil_works/chairs.py)
    kit.stand(s.mesh(), (x, y, 0.02), k, index=THING)
    f = Shape("works-floor", 2)
    half, near, far = 0.72 * wide * away / PANEL.focal, y - 0.32, y + 2.0
    n, deep = 11, 3
    for i in range(n):
        for j in range(deep):
            f.use(P.steel(f.rnd.choice((0, 2)))).box((x + (i + 0.5 - n / 2) * 2 * half / n, near + (j + 0.5) * (far - near) / deep, 0.0), (2 * half / n - 0.012, (far - near) / deep - 0.012, 0.05), 0.006)
    P.hazard(f, x - half, x + half, near - 0.004, -0.02, 0.05, 0.10)
    kit.stand(f.mesh(), (0, 0, 0), index=PAVING)
    if live:
        for i, at in enumerate((-1.2, -0.4, 0.4, 1.2)):
            glow((x + at * k, y + 0.05 * k, 1.0 * k), 9 * k * k, ("#8fbaff", "#ffc46a")[i % 2], 0.12)


def left():
    for i, (make, unit, row, k, cable) in enumerate(LEFT):
        away = PANEL.away_at(row)
        mesh = make(cable, i, closed=True) if cable else make(i)
        kit.stand(mesh, (*PANEL.spot(unit, away), 0), k, index=THING)


def line(lit):
    """The track across the town's foot, and the tram on it."""
    y = PANEL.away_at(RAIL)
    track.lay(-10.2, 10.2, y, 0.62)
    s = Shape("tram-wire", 5)
    ends = [track.pole(s, PANEL.spot(u, y)[0], y + 0.34, 0.90, 0.30, 0.017) for u in POLES]
    ends = [(x, y, z) for x, _, z in ends]
    for a, b in zip(ends, ends[1:]):
        track.wire(s, a, b, 0.02, 0.005)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    x = PANEL.spot(TRAM, y)[0]
    kit.stand(tram(lit, closed=True), (x, y, 0.05), 0.62, index=THING)
    if lit:
        for at in (-0.4, 0.4):
            glow((x + at, y - 0.5, 0.30), 1.6, "#ffbe68", 0.15)


def stand(power):
    stage("east" in power)
    left()
    line(len(power) == 2)
