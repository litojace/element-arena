"""The way on from the port at dusk (heights-crossing): its last stone, the
Sheep Field's first, and the rope bridge between, its middle clear for the
dream that comes down there. Numbers from scenery/paint/heights-crossing.ts."""
from floating_stones import stone, things, timber
from floating_stones.sheep import LONG, sheep
from floating_stones.stone import Stone
from heights import palette as P
from heights_hours import EVENING

PORT = Stone(960, 712, 600, 80, 320, 151)
FIELD = Stone(2700, 690, 560, 76, 300, 157)
FLOCK = ((-0.02, -0.28, 128, 65, -1), (0.36, 0.02, 156, 66, 1))
COTTON = ((430, 934, 96), (1560, 944, 84), (1800, 930, 62), (2060, 942, 80), (3220, 934, 98))


def build(camera, look_only=False):
    for st, way in ((PORT, ((-0.5, 0.42), (0.2, 0.36), (0.89, 0))), (FIELD, ((-0.89, 0), (-0.1, 0.34), (0.8, 0.2)))):
        stone.lay(camera, st)
        clear = stone.flags(camera, st, way, 0.24, st.seed)
        stone.meadow(camera, st, 4000 if look_only else 60_000, keep=clear)
    things.house(camera, (690, 690), 250, P.MINT, 47, dots=P.CREAM)
    things.lamp(camera, PORT.seen(0.24, -0.4), 230)
    things.tree(camera, FIELD.seen(0.62, -0.42), 250, 13)
    things.fence(camera, FIELD, ((-0.5, -0.78), (-0.28, -0.88), (-0.06, -0.93), (0.16, -0.93), (0.38, -0.88)), 64)
    for u, v, long, seed, faces in FLOCK:
        things.stand(camera, sheep(seed), *FIELD.seen(u, v), long, LONG, turn=0.1 * faces, mirror=faces > 0, sink=0.02)
    ends = [(*(float(p) for p in st.on(camera, u, 0.0)), 0.03) for st, u in ((PORT, 0.90), (FIELD, -0.90))]
    timber.rope_bridge(*ends, 0.50, 92 * PORT.scale(camera, 0), 3)
    things.crystals(camera, PORT, 0.40, 0.28, 0.34, 0)
    things.crystals(camera, FIELD, 0.22, 0.26, 0.32, 1)
    for i, (x, row, size) in enumerate(COTTON):
        things.cotton(camera, x, row, size, 5.0, 860 + i)
    stone.cloud_light()
    EVENING.light()
    return camera
