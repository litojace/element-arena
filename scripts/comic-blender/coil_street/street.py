"""All of the street, for whoever has the current."""
import trailkit  # noqa: F401
import kit
from coil_town import lamps, rows, sheen, wet
from coil_town.rows import House
from coilworks import palette as P
from kinds import PAVING
from kit import Shape

from . import laundry, washing
from .views import PANEL

END = 44.0                                        # how far the street is laid
WALLS, ROOFS, FLOORS = ("rust", "slate", "teal", "plum"), ("gable", "vault", "flat", "gable", "vault"), (2, 3, 1, 3)
LEFT = ((1650, 560, 88), (1520, 574, 112), (1352, 594, 146), (1130, 620, 196), (826, 650, 262), (430, 682, 340), (-20, 706, 400))
RIGHT = ((2090, 560, 88), (2222, 574, 112), (2390, 594, 146), (3310, 694, 360))
LAMPS = ((1555, 600, 150, "west", 1), (1300, 652, 228, "west", 1), (2140, 600, 150, "east", -1), (2470, 652, 228, "east", -1))
POOLS = ((700, 790, 170), (1120, 712, 100), (2760, 770, 180), (3240, 850, 200), (260, 850, 190))
HALF = 1.22                                       # the road's half width
CURB = 0.13


def houses(side, spots):
    turn = side == "east"
    for k, (unit, row, s) in enumerate(spots):
        yield House(unit, row, s, FLOORS[k % 4], ROOFS[(k + turn) % 5], WALLS[(k + turn) % 4], side, (351 if turn else 330) + k, ("copper", "patina")[(k // 2) % 2])


def ground():
    side = lambda y: y * 0.66 + 0.8
    wet.slabs((-14, 14, 4.4, END), lambda x, y: HALF + CURB * 0.5 < abs(x) and abs(x) < side(y))
    wet.setts(-HALF, HALF, 4.4, END)
    s = Shape("street-curbs", 73)
    n = 46
    for i in range(n):
        a, b = 4.4 + (END - 4.4) * i / n, 4.4 + (END - 4.4) * (i + 1) / n - 0.02
        for sx in (-1, 1):
            s.use(P.steel(s.rnd.choice((0, 1)))).box((sx * (HALF + CURB / 2), (a + b) / 2, 0.0), (CURB, b - a, 0.09), 0.014)
    # The storm line: a copper strip let into the road, blue enamel on its
    # west side, yellow on its east.
    for dx, wide, stuff in ((-0.045, 0.040, P.plain("#5a8cf0")), (0.045, 0.040, P.plain("#efbf45")), (0.0, 0.036, P.copper())):
        s.use(stuff).box((dx, (4.4 + END) / 2, 0.018), (wide, END - 4.4, 0.012 if dx else 0.020), 0.003)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def stand(power, hour):
    ground()
    for h in (*houses("west", LEFT), *houses("east", RIGHT)):
        rows.stand(h, PANEL, power)
    laundry.stand("east" in power)
    for unit, row, tall, side, toward in LAMPS:
        lamps.stand(PANEL, unit, row, tall, side, power, toward)
    for i, (unit, row, half) in enumerate(POOLS):
        wet.pool(PANEL, unit, row, half, 90 + i)
    sheen.under(hour, PANEL)
    washing.rail()
    washing.line()
