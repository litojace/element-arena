"""What the yard and its gate share: the flagstones, the wall round them, the
garden's trees over it. Each line lies where today's picture has it
(paint/gardens-yard.ts), since the game lays the ink and the lights over it."""
import trailkit  # noqa: F401
import kit
from gardens import palette as P
from gardens.masonry import courses, ivy, pillar
from kinds import LITTLE, PAVING, THING
from kit import Shape, hue
from nature import cloud_tree

from gardens_moon import moonlight
from paved import stone as flagstone

from .views import PANEL

FOOT = 628                             # the row the wall's foot shows on
AWAY = PANEL.away_at(FOOT)
UNIT = AWAY / PANEL.focal              # one of the picture's units, at the wall
WALL_TOP, SPAN = 442, 480
FLAG = 300 * 2900 * 0.65 / 250 / 2900  # across; and deep, in steps of its own
DEEP = 3 / 7 * 2900 * 0.65 / 250
IVY = (330, 1000, 1210, 1700, 2180, 2560, 2930, 3330)
TREES = ((160, 330, "cherry"), (560, 260, "evergreen"), (930, 300, "maple"), (2560, 330, "cherry"), (2960, 270, "evergreen"), (3400, 320, "maple"))
TONES = {"cherry": P.CHERRY, "maple": P.MAPLE, "evergreen": P.EVERGREEN}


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


def wall(lit, gap=None):
    """The low wall, its pillars and their niches; `gap`: from and to where
    across the gate stands in it. Built at the kit's size, stood larger."""
    k, y = 1.6, 0.17
    to = lambda unit: (unit - 1800) * UNIT / k
    s = Shape("yard-wall", 8)
    spans = ((-140, gap[0]), (gap[1], 3740)) if gap else ((-140, 3740),)
    high = (FOOT - WALL_TOP) * UNIT / k
    for a, b in spans:
        courses(s, to(a), to(b), y, high - 0.115, rows=4)
    for i in range(-4, 4):
        at = 1800 + (i + 0.5) * SPAN
        if not gap or not gap[0] - 60 < at < gap[1] + 60:
            pillar(s, to(at), y, high - 0.03, lit, 0.20)
    for i, at in enumerate(IVY):
        if not gap or not gap[0] < at < gap[1]:
            ivy(s, to(at + 42), y - 0.19, high + 0.01, 0.34, 0.36 + 0.03 * (i % 3))
    kit.stand(s.mesh(), (0, AWAY, 0), k, index=THING)


def flames(gap=None):
    """Where the niches' flames burn, for the light they throw."""
    for i in range(-4, 4):
        at = 1800 + (i + 0.5) * SPAN
        if not gap or not gap[0] - 60 < at < gap[1] + 60:
            yield (at - 1800) * UNIT, AWAY - 0.42, 0.55


def beyond():
    """The night garden's trees over the wall."""
    away = AWAY + 1.6
    k = away / PANEL.focal
    for i, (u, tall, kind) in enumerate(TREES):
        mesh = cloud_tree(f"yard-{kind}-{i}", 50 + i, TONES[kind], P.BARK, 1.05, 1.05)
        kit.stand(mesh, ((u - 1800) * k, away, 0), (tall + 126) * k / 1.12, 0.7 * i, index=THING)


def court(lit=False, gap=None):
    flags()
    moss()
    wall(lit, gap)
    beyond()
    moonlight(strong=1.25, sky_strong=0.62)  # calmer than the trail's: the pale flags fill half the picture
