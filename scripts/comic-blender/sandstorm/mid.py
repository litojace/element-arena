"""The canyon's walls stepping down on either side, its hoodoos, its sand and
what lives there (sandstorm-mid). Places are the painter's own."""
import numpy as np
import trailkit  # noqa: F401
import kit
from kinds import LITTLE, THING
from kit import Shape, hue
from peaks import palette as P
from peaks.props import hoodoo, saguaro
from peaks_hours import DUSK
from red_rock import Beds, Block, block, sand

from .views import PANEL

FOOT = 650
# Each step of a wall: from, to, the row of its top, how much farther back.
WEST = ((-420, 356, 62, 1.5), (300, 622, 172, 0.9), (560, 852, 316, 0.45), (800, 1040, 462, 0.0))
EAST = ((3375, 4000, 40, 1.8), (3080, 3480, 112, 1.3), (2815, 3180, 260, 0.8), (2590, 2900, 428, 0.4), (2500, 2680, 560, 0.0))
HOODOOS = ((1190, 668, 330, 941), (1096, 680, 200, 942), (2440, 674, 380, 943), (2570, 692, 210, 944))
MADE = 1.6  # a hoodoo is made this tall, then stood as large as it shows
CACTI = ((3010, 716, 250), (640, 706, 190))
TUFTS = ((1350, 704, 40), (2230, 716, 46), (540, 780, 64), (2790, 792, 66), (3260, 760, 56), (1690, 690, 30), (980, 842, 74))
SKULL = (860, 772, 44)


def on(unit, row):
    away = PANEL.away_at(row)
    return (*PANEL.spot(unit, away), 0), away / PANEL.focal


def walls():
    beds, front = Beds(922, 0.215, 3.2), PANEL.away_at(FOOT)
    for i, (a, b, row, back) in enumerate(WEST + EAST):
        away = front + back
        block(Block(PANEL.spot(a, away)[0], PANEL.spot(b, away)[0], away, 2.6, PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal, 40 + i), beds, 0.013)


def fallen():
    """Stones at the walls' feet, and here and there on the sand."""
    r = np.random.default_rng(950)
    s = Shape("canyon-stones", 95)
    red = [hue(c, second=P.RED_LIT, mottle=0.2, bump=0.5, worn=0.35, vary=0.03) for c in ("#b5532f", "#c9693d", "#9c4429")]
    spots = [(float(r.uniform(a, b)), float(r.uniform(652, 668)), float(r.uniform(5, 24))) for a, b in ((-20, 1060), (2520, 3620)) for _ in range(30)]
    spots += [(float(r.uniform(0, 3600)), float(r.uniform(690, 880)), 3 + 13 * float(r.random()) ** 2) for _ in range(40)]
    for unit, row, size in spots:
        (x, y, _), k = on(unit, row)
        q = size * k
        s.use(red[int(r.integers(3))]).ball((x, y, q * 0.32), q, (1.35, 1.0, 0.75), 2, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def straw(seed):
    """A tuft of dry grass, its blades bent by the wind from the left."""
    s = Shape("straw", seed)
    for i in range(20):
        a, out, h = s.rnd.uniform(0, 6.28), s.rnd.uniform(0.02, 0.12), s.rnd.uniform(0.11, 0.20)
        x, y, blow = out * np.cos(a), out * np.sin(a), s.rnd.uniform(0.02, 0.07)
        s.use(hue(("#e0bc68", "#f0d48c", "#c79c50")[i % 3], worn=0, vary=0.05))
        s.tube([(x * 0.2, y * 0.2, -0.01), (x * 0.6 + blow * 0.3, y * 0.6, h * 0.65), (x + blow, y, h)], [0.0085, 0.0065, 0.001], 4)
    return s.mesh()


def skull(at, size):
    """A steer's skull, bleached, half sunk in the sand, looking at us."""
    s = Shape("skull", 1)
    bone, dark = hue("#ece0c6", second="#fbf4e2", mottle=0.12, worn=0.3, vary=0), hue("#5a4238", worn=0, vary=0)
    s.use(bone).ball((0, 0, 0.62), 0.34, (1.0, 0.8, 0.82), 3)
    s.ball((0, -0.12, 0.28), 0.23, (0.92, 0.85, 1.5), 3)
    s.ball((0, -0.17, 0.04), 0.20, (1.0, 0.9, 0.7), 3)
    for side in (-1, 1):
        s.use(bone).tube([(side * 0.24, 0, 0.74), (side * 0.56, 0, 0.78), (side * 0.84, -0.02, 0.92), (side * 0.94, -0.03, 1.16)], [0.095, 0.080, 0.050, 0.008], 10)
        s.use(dark).ball((side * 0.17, -0.235, 0.56), 0.088, (1.0, 0.45, 1.1), 3)
        s.ball((side * 0.065, -0.335, 0.10), 0.036, (0.8, 0.5, 1.6), 2)
    kit.stand(s.mesh(), at, size, 0.12, THING)


def build(camera, look_only=False):
    sand(3.9, 42.0)
    walls()
    fallen()
    for unit, row, tall, seed in HOODOOS:
        at, k = on(unit, row)
        kit.stand(hoodoo(0.52 * MADE, MADE, seed), at, tall * k / MADE, 0, THING)
    for i, (unit, row, tall) in enumerate(CACTI):
        at, k = on(unit, row)
        kit.stand(saguaro(3 + i), at, tall * k / 1.28, 0, THING, mirror=bool(i))
    for i, (unit, row, tall) in enumerate(TUFTS):
        at, k = on(unit, row)
        kit.stand(straw(60 + i), at, tall * k / 0.20, 0, LITTLE)
    at, k = on(SKULL[0], SKULL[1])
    skull(at, SKULL[2] * k)
    DUSK.light()
    return camera
