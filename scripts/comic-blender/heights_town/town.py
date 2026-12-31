"""The whole town over the sea of cloud: the port, the Sheep Field, the
Observatory's hill, the bridges between them and the marble steps up to the
Nest. Numbers from scenery/paint/heights-wide.ts; at every panel's shape the
stones lie in the middle 0.2 to 0.8 of the width."""
import math

import trailkit  # noqa: F401
import cloud_floor
import kit
from floating_stones import stone, things, timber
from floating_stones.sheep import LEG, LONG, sheep
from floating_stones.steps import marble_step
from floating_stones.stone import Stone
from heights import palette as P, props
from heights.pillows import cloth
from kinds import THING
from kit import Shape
from things import rope

PORT = Stone(1260, 640, 400, 58, 190, 11)
TERRACE = Stone(1152, 566, 245, 22, 90, 14)
FIELD = Stone(2020, 668, 262, 46, 150, 23)
HILL = Stone(2599, 604, 216, 32, 170, 37)
TALLER = 1.25  # our houses to the button, the painter's to the eaves' round
BACK = ((996, 566, 74, P.LILAC, None, False), (1116, 562, 66, P.BUTTER, P.CREAM, False), (1242, 568, 78, P.MINT, None, False))
FRONT = ((1036, 640, 132, P.ROSE, None, True), (1246, 626, 112, P.MINT, P.CREAM, False), (1446, 636, 138, P.BUTTER, None, False))
TREES = ((931, 566, 84, 2), (1324, 568, 92, 3), (1146, 628, 118, 5), (1598, 640, 146, 4), (904, 646, 126, 6))
LAMPS = ((1152, 668, 104, 1), (1350, 664, 100, -1))
STREET = ((-0.94, 0.3), (-0.4, 0.42), (0.2, 0.36), (0.91, 0.18))
JETTY = ((896, 676), (646, 742))
BROOM = (1552, 662, 112, -34)
FLOCK = ((-0.28, -0.55, 74, 1), (0.42, -0.5, 72, -1), (-0.62, 0.1, 88, -1), (0.62, 0.16, 88, 1))
STIRRER = (0.02, 0.42, 104, 1)  # a picture of its own while it sleeps (stirrer.py)
STEPS = 6
LOOKS = (-0.80, -0.22, 0.56)  # the telescope: up and across, so that its length shows
COTTON = ((590, 890, 78), (690, 884, 84), (790, 878, 80), (880, 870, 74), (965, 884, 60), (640, 942, 84), (760, 944, 88), (890, 942, 84), (1090, 906, 74), (1330, 912, 84), (1960, 896, 56), (2110, 890, 48), (2590, 820, 50))


def broom(camera):
    """Planted mid-sweep: Zest leans on it."""
    unit, row, tall, lean = BROOM
    away = camera.away_at(row)
    k = away / camera.focal
    x, y = camera.spot(unit, away)
    h, d = tall * k, lean * k
    s = Shape("broom", 2)
    s.use(props.wood(1)).tube([(x + 0.28 * d, y, 0.28 * h), (x + d, y, h)], 0.020 * h, 8)
    s.use(rope(P.BUTTER))
    for i in range(26):
        a, q = i * 2.4, math.sqrt((i + 0.5) / 26)
        s.tube([(x + 0.3 * d + 0.02 * h * math.cos(a) * q, y + 0.02 * h * math.sin(a) * q, 0.31 * h), (x + 0.13 * h * math.cos(a) * q, y + 0.06 * h * math.sin(a) * q, 0.0)], 0.016 * h, 5)
    s.use(cloth(P.ROSE)).tube([(x + 0.27 * d, y, 0.27 * h), (x + 0.24 * d, y, 0.23 * h)], 0.045 * h, 12)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def port(camera, look_only):
    stone.lay(camera, TERRACE)
    stone.lay(camera, PORT)
    clear = stone.flags(camera, PORT, STREET, 0.26, 5)
    stone.meadow(camera, PORT, 3000 if look_only else 50_000, keep=clear)
    stone.meadow(camera, TERRACE, 1500 if look_only else 16_000)
    for i, (unit, row, s, colour, dots, cap) in enumerate(BACK + FRONT):
        things.house(camera, (unit, row), TALLER * s, colour, i + 1, dots, cap)
    for unit, row, tall, seed in TREES:
        things.tree(camera, (unit, row), tall, seed)
    for unit, row, tall, faces in LAMPS:
        things.lamp(camera, (unit, row), tall, faces=faces)
    broom(camera)
    (x0, y0), (x1, y1) = (camera.spot(unit, camera.away_at(row)) for unit, row in JETTY)
    timber.jetty((x0, y0, 0.02), (x1, y1, 0.02), 0.42, -0.60, 8)
    things.crystals(camera, PORT, 0.27, 0.17, 0.34, 0)


def sheep_field(camera, look_only, awake):
    stone.lay(camera, FIELD)
    stone.meadow(camera, FIELD, 2000 if look_only else 26_000)
    rim = [(math.cos(a) * 0.9, math.sin(a) * 0.86) for a in (math.pi * (1.06 + i / 12 * 0.88) for i in range(13))]
    things.fence(camera, FIELD, rim, 34)
    things.tree(camera, FIELD.seen(0.62, -0.5), 118, 7)
    for i, (u, v, long, faces) in enumerate(FLOCK + ((STIRRER,) if awake else ())):
        things.stand(camera, sheep(60 + i, awake), *FIELD.seen(u, v), long, LONG, turn=0.1 * (i % 3 - 1), mirror=faces > 0, sink=-LEG if awake else 0.02)
    things.crystals(camera, FIELD, -0.22, 0.15, 0.28, 1)


def observatory_hill(camera, look_only):
    stone.lay(camera, HILL)
    clear = stone.flags(camera, HILL, ((-0.9, 0.25), (-0.3, 0.5), (0.12, 0.25)), 0.26, 9)
    stone.meadow(camera, HILL, 2000 if look_only else 22_000, keep=clear)
    things.stand(camera, props.observatory(9, LOOKS, 0.52), *HILL.seen(0.06, 0.0), 300, 1.40)
    things.tree(camera, HILL.seen(0.70, -0.2), 112, 9)
    things.lamp(camera, HILL.seen(-0.56, 0.3), 92)
    things.crystals(camera, HILL, 0.16, 0.24, 0.36, 2)


def between(camera, a, u, v, b, p, q, sag):
    """A rope bridge from one stone's edge to the next one's."""
    ends = [(*(float(n) for n in s.on(camera, *at)), 0.03) for s, at in ((a, (u, v)), (b, (p, q)))]
    timber.rope_bridge(*ends, 0.36, sag * a.scale(camera, 0), 3)


def way_up(camera):
    """Steps from the hill's near edge to the Nest's balcony, smaller as they
    climb away."""
    for i in range(STEPS + 1):
        t = i / STEPS
        marble_step(camera, 2283 + 160 * t ** 1.4, 370 + 214 * t, 36 + 40 * t, 40 - 18 * t, 190 + i)


def stand(camera, look_only, from_nest=False):
    """`from_nest`: as it is seen from there on the last morning, the flock up
    on its feet, and no steps, which end where the eye is."""
    if not from_nest:
        way_up(camera)
    observatory_hill(camera, look_only)
    port(camera, look_only)
    sheep_field(camera, look_only, from_nest)
    between(camera, FIELD, 0.90, 0.0, HILL, -0.92, 0.15, 24)
    between(camera, PORT, 0.93, 0.12, FIELD, -0.92, 0.05, 20)
    if cloud_floor.OF_FOG:
        return  # balls of cotton on a sea of fog look like strays
    for i, (unit, row, size) in enumerate(COTTON):
        things.cotton(camera, unit, row, size, 6.9 if unit < 1000 else 9.4 if unit < 2300 else 16.5, 890 + i)
