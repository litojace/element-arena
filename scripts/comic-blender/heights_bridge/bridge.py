"""The bridge to the Nest at night (heights-bridge): the town's last stone,
its rope bridge from a post thick enough to sit on, and the Nest's foot, where
marble steps float up out of sight. Numbers from
scenery/paint/heights-bridge.ts."""
import math

import trailkit  # noqa: F401
import kit
from floating_stones import stone, things, timber
from floating_stones.stone import Stone
from heights import palette as P
from heights.props import marble, wood
from heights_hours import NIGHT
from kinds import THING
from kit import Shape
from ropes import wound
from teahouse_row.lamps import amber
from things import gold, rope

NEAR = Stone(1322, 700, 520, 74, 330, 131)
FOOT = Stone(2790, 690, 560, 78, 330, 137)
PERCH = (1800, 720, 176, 56)  # PERCH_POST: where who sits on it sits
STEPS = ((3430, 96, 150), (3360, 230, 170), (3270, 362, 190), (3170, 490, 214))  # each one's top, how wide
COTTON = ((950, 930, 90), (1860, 940, 74), (2030, 928, 56), (2260, 944, 84), (3240, 936, 92))
WIDE = 0.50


def steps(camera):
    """Rounds of marble with a gold lip, each on its own hanging rock."""
    for i, (unit, row, wide) in enumerate(STEPS):
        away = 15.0 - 0.6 * i
        k = away / camera.focal
        x, y = camera.spot(unit, away)
        z, r = camera.eye + (camera.horizon - row) * k, wide / 2 * k
        s = Shape("step", i)
        s.use(marble(i)).lathe([(0.90 * r, -0.17 * r), (0.98 * r, -0.13 * r), (r, -0.03 * r), (0.975 * r, 0), (0.01, 0)], 56)
        s.use(gold()).lathe([(0.99 * r, -0.075 * r), (1.02 * r, -0.05 * r), (0.99 * r, -0.025 * r)], 56, close=False)
        kit.stand(s.mesh(), (x, y, z), index=THING)
        stone.hang(f"step-rock-{i}", 180 + i, lambda u, v, x=x, y=y, r=r: (x + 0.9 * r * u, y + 0.9 * r * v), 1.05 * r, drop=0.16 * r, up=z)


def perch_post(camera):
    unit, row, tall, wide = PERCH
    away = camera.away_at(row)
    k = away / camera.focal
    x, y = camera.spot(unit, away)
    r, h = wide / 2 * k, tall * k
    s = Shape("perch-post", 3)
    s.use(wood(0)).lathe([(1.10 * r, -0.04), (1.04 * r, 0.10 * h), (0.97 * r, 0.6 * h), (0.99 * r, 0.975 * h), (0.93 * r, h)], 40)
    s.use(wood(1)).lathe([(0.93 * r, h), (0.55 * r, 1.006 * h), (0.001, 1.008 * h)], 40, close=False)
    s.use(rope(P.BUTTER))
    wound(s, 0, 0, [(0.335 + 0.050 * i) * h for i in range(4)], 0.99 * r, 0.026 * h, 40)
    kit.stand(s.mesh(), (x, y, 0), index=THING)
    return x, y


def build(camera, look_only=False):
    steps(camera)
    for st, way in ((NEAR, ((-0.95, 0.3), (0.0, 0.35), (0.88, 0.1))), (FOOT, ((-0.89, 0.05), (-0.1, 0.3), (0.74, -0.35)))):
        stone.lay(camera, st)
        clear = stone.flags(camera, st, way, 0.24, st.seed)
        stone.meadow(camera, st, 4000 if look_only else 60_000, keep=clear)
    things.tree(camera, NEAR.seen(-0.62, -0.42), 250, 14)
    things.tree(camera, FOOT.seen(0.42, -0.5), 200, 9)
    x, y = perch_post(camera)
    ax, ay = (float(p) for p in FOOT.on(camera, -0.90, 0.0))
    # Its near rope begins at the thick post itself, whichever way it runs.
    turn, half = math.atan2(ay - y, ax - x), 0.44 * WIDE
    timber.rope_bridge((x - half * math.sin(turn), y + half * math.cos(turn), 0.03), (ax, ay, 0.03), WIDE, 66 * NEAR.scale(camera, 0), 3, posts=((0, 1), (1, -1), (1, 1)))
    things.lamp(camera, NEAR.seen(-0.12, -0.45), 220, lit=8.0)
    things.crystals(camera, NEAR, 0.42, 0.24, 0.34, 0)
    things.crystals(camera, FOOT, 0.25, 0.26, 0.32, 1)
    for i, (u, row, size) in enumerate(COTTON):
        things.cotton(camera, u, row, size, 5.0, 870 + i)
    stone.cloud_light(0.45, "#8f86d6")
    amber(0.45)
    NIGHT.light()
    return camera
