"""Before the yard: the street's flagstones, and the low plastered wall round
it, capped piers in it (raid_lantern_yard/walls.py)."""
from . import calligrapher  # noqa: F401
import kit
from gardens import palette as P
from kinds import LITTLE, PAVING, THING
from kit import Shape, hue

from built import Built
from raid_lantern_yard import palette, plan, walls

from paved import stone as flagstone

from .court import AWAY, FOOT, SPAN, UNIT, WALL_TOP, beyond, moon
from .ivy import ivy

IVY = ((380, 0.9, 0.55), (1130, 0.8, 0.45), (2440, 0.9, 0.50), (3160, 1.0, 0.60))  # where on the wall, how wide, how far down
FLAG = 300 * 2900 * 0.65 / 250 / 2900  # across; and deep, in steps of its own
DEEP = 3 / 7 * 2900 * 0.65 / 250
SIZE = 1.5                             # the wall beside the fight's: one looks over it there, up at it here
OVER = 9                               # px the piers stand over the wall
RISE = 76                              # px of height to a unit (court-blender/game_view.py)


def flags():
    """The great worn squares, moss in the joints between them."""
    for name, rows, index in (("near", (1, 2), PAVING), ("far", (3, 4, 5), LITTLE)):
        s = Shape(f"flags-{name}", 11)
        for j in rows:
            y0, y1 = max(3.2, DEEP * j), min(AWAY + 0.1, DEEP * (j + 1))
            wide = int(y1 * 0.66 / FLAG) + 2
            for i in range(-wide, wide + 1):
                x = (i - 0.5) * FLAG
                s.use(hue(("#a29bc8", "#b0a9d4", "#968fc0")[s.rnd.randrange(3)], second=P.STONE_LIT, moss=P.MOSS, mossy=0.12, mottle=0.22, grain=14, bump=0.4, worn=0.45))
                flagstone(s, [(x + 0.014, y0 + 0.05), (x + FLAG - 0.014, y0 + 0.05), (x + FLAG - 0.014, y1 - 0.05), (x + 0.014, y1 - 0.05)], s.rnd.uniform(-0.005, 0.005), edge=0.014)
        kit.stand(s.mesh(), (0, 0, 0), index=index)
    s = Shape("flag-moss").use(hue("#4a5f52", second="#6f8a62", mottle=0.35, grain=40, bump=0.8, worn=0, vary=0))
    s.box((0, 12, -0.03), (30, 20, 0.03), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def moss():
    """Along the wall's foot, where the rain stands, and in the joints."""
    s = Shape("yard-moss", 5)
    r = s.rnd
    s.use(hue(P.MOSS, second="#a9c07c", grain=60, bump=0.9, worn=0, vary=0))
    for _ in range(90):
        x, y = r.uniform(-11, 11), AWAY - abs(r.gauss(0, 0.05))
        for _ in range(10):
            s.ball((x + r.gauss(0, 0.10), y + r.gauss(0, 0.02), 0.0), r.uniform(0.012, 0.030), (1.6, 1.2, 0.5), 1, 0.3)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def wall(gap):
    """`gap`: from and to where across the gate stands in it."""
    to = lambda unit: (unit - 1800) * UNIT * 100 / SIZE
    high = (FOOT - WALL_TOP) * UNIT * RISE / SIZE - 13  # its tiles on top of that
    s = Built("yard-wall")
    for a, b in ((-140, gap[0]), (gap[1], 3740)):
        s.use(palette.stone(True)).block(to(a), to(b), -4, 15, 0, 8)
        s.use(palette.plaster()).block(to(a), to(b), 0, 11, 7, high)
        s.use(palette.wood()).block(to(a), to(b), -1, 12, high - 5, high)
        walls.coping(s, to(a), to(b), 0, 11, high, False)
    plan.PIER = {**plan.PIER, "high": high + OVER}
    for i in range(-4, 4):
        at = 1800 + (i + 0.5) * SPAN
        if not gap[0] - 60 < at < gap[1] + 60:
            walls.pier(s, to(at), 11 + plan.PIER["wide"] * 0.65 / 2)
    kit.stand(s.mesh(), (0, AWAY, 0), SIZE, index=THING)
    overgrown(AWAY, (FOOT - WALL_TOP) * UNIT)


def overgrown(away, high):
    """Ivy over the wall's tiles, down from their edge."""
    s = Shape("wall-ivy", 23)
    for at, wide, drop in IVY:
        x, edge = (at - 1800) * UNIT, 14 * SIZE / 100
        ivy(s, [(x, away - 0.10, high + 0.04), (x, away - edge - 0.10, high - 0.12)], wide, drop, 11)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def outside(gap):
    flags()
    moss()
    wall(gap)
    beyond()
    moon()
