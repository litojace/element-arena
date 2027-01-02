"""The Sheep Field: the flock asleep inside its low fence, the crook in the
turf, a path away to where a dream comes down (scenery/paint/heights-pasture.ts
has the same numbers)."""
import math

from floating_stones import stone, things
from floating_stones.sheep import LONG, sheep
from floating_stones.stone import Stone
from heights_hours import EVENING

FIELD = Stone(1818, 748, 1210, 112, 300, 127)
FLOCK = ((0.7, -0.52, 168, -1), (-0.13, -0.58, 176, 1), (-0.75, -0.2, 214, 1), (0.83, 0.16, 236, -1), (-0.54, 0.44, 256, 1))
TREES = ((-0.5, -0.62, 300, 5), (0.9, -0.4, 250, 8))
CROOK = (-0.312, 0.24)
PATH = ((0.02, 0.92), (0.2, 0.62), (0.36, 0.34), (0.42, 0.02), (0.4, -0.34))


def build(camera, look_only=False):
    stone.lay(camera, FIELD)
    clear = stone.flags(camera, FIELD, PATH, 0.24, 17)
    stone.meadow(camera, FIELD, 5000 if look_only else 90_000, keep=clear)
    rim = [(math.cos(a) * 0.91, math.sin(a) * 0.88) for a in (math.pi * (1.04 + i / 20 * 0.92) for i in range(21))]
    things.fence(camera, FIELD, rim, 74)
    for u, v, tall, seed in TREES:
        things.tree(camera, FIELD.seen(u, v), tall, seed)
    for i, (u, v, long, faces) in enumerate(FLOCK):
        things.stand(camera, sheep(160 + i), *FIELD.seen(u, v), long, LONG, turn=0.12 * (i % 3 - 1), mirror=faces > 0, sink=0.02)
    things.crook(camera, FIELD.seen(*CROOK), 236, -34)
    things.crystals(camera, FIELD, -0.52, 0.24, 0.30, 0)
    things.crystals(camera, FIELD, 0.36, 0.26, 0.32, 1)
    for i, (x, row, size) in enumerate(((760, 946, 70), (1410, 958, 58), (2310, 962, 74), (2900, 934, 82))):
        things.cotton(camera, x, row, size, 4.6, 830 + i)
    stone.cloud_light()
    EVENING.light()
    return camera
