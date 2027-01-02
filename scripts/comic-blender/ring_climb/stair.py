"""The great stair: steel steps with a worn edge between two cheeks, copper
hands on posts, a globe on every post. A flight is dark or alight."""
import trailkit  # noqa: F401
import kit
from coilworks import palette as P
from kinds import LAMP, THING
from kit import Shape
from lantern_yard.lamps import glow

from .views import DEEP, METER, at

RISE, GOING, HALF, STEPS = 0.25, 0.36, 3.9, 22
TOP = STEPS * RISE
FLIGHTS = ((0, 6), (6, 11), (11, 16), (16, STEPS))          # the steps that light together
POSTS = tuple(range(1, STEPS, 4))
CHEEK, TALL = 0.42, 1.05
WARM = "#ffc65e"


def steps(s, lights, start, lit):
    deep, high = GOING * DEEP, RISE * METER
    for i in range(STEPS):
        _, y, z = at(0, (i + 1) * RISE, i * GOING, start)
        s.use(P.steel(2)).box((0, y + deep, z - high / 2 - 0.004), (2 * HALF * METER, 2 * deep, high + 0.012), 0.004)
        s.use(P.steel(1)).box((0, y + deep - 0.02, z - 0.010), (2 * HALF * METER, 2 * deep + 0.03, 0.026), 0.006)
        s.use(P.iron())
        for k in range(17):                                 # studs pressed in the riser
            s.ball(((k - 8) * HALF * METER / 8.6, y - 0.001, z - high * 0.56), 0.010, (1.5, 0.4, 0.8), 1)
        if i < lit:                                         # the light under its edge, and what it does to the riser
            lights.use(P.lit("#ffd27a", 0.95)).box((0, y - 0.024, z - 0.030), (2 * HALF * METER - 0.06, 0.012, 0.016), 0.003)
            s.use(P.lit("#e8963c", 0.20)).box((0, y - 0.006, z - high * 0.60), (2 * HALF * METER, 0.008, high * 0.72), 0.002)


def sides(s, lights, start, lit):
    for side in (-1, 1):
        x = side * (HALF + CHEEK / 2) * METER
        for i in range(STEPS):
            _, y, z = at(0, (i + 1) * RISE + 0.10, i * GOING, start)
            s.use(P.steel(0)).box((x, y + GOING * DEEP, z / 2), (CHEEK * METER, 2 * GOING * DEEP, z), 0.010)
        heads = []
        for i in POSTS:
            _, y, z = at(0, (i + 1) * RISE + 0.10, (i + 0.5) * GOING, start)
            head = z + TALL * METER
            s.use(P.iron()).box((x, y, z + 0.012), (0.11, 0.11, 0.03), 0.006)
            s.use(P.steel(1)).tube([(x, y, z), (x, y, head)], 0.021, 9)
            s.use(P.iron()).lathe([(0.020, 0.0), (0.046, 0.012), (0.046, 0.026), (0.026, 0.036)], 16, (x, y, head + 0.012), close=False)
            (lights.use(P.lit("#ffc98c", 1.0)) if i < lit else s.use(P.dark_glass())).ball((x, y, head + 0.092), 0.058, n=3)
            heads.append((x, y, head))
            if i < lit:
                glow((x - side * 0.10, y - 0.30, head + 0.06), 7, WARM, 0.10)
        s.use(P.copper()).tube(heads, 0.030, 10)


def stand(start, lit=0):
    """`lit`: how many steps from the foot up are alight."""
    s, lights = Shape("great-stair", 22), Shape("stair-lights", 23)
    steps(s, lights, start, lit)
    sides(s, lights, start, lit)
    _, y, _ = at(0, 0, 0, start)
    half = (HALF + CHEEK) * METER
    P.hazard(s, -half, half, y - 0.012, 0.0, 0.055, 0.14)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    if lit:
        kit.stand(lights.mesh(), (0, 0, 0), index=LAMP)
    for a, b in FLIGHTS:                                    # each flight's light, up and across
        if b <= lit:
            _, y, z = at(0, (a + b) / 2 * RISE + 0.9, a * GOING, start)
            for x in (-0.8, 0.8):
                glow((x, y - 0.4, z), 26, WARM, 0.5)
