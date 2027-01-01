"""Auralynx's stone across the gap (heights-perch): a small one of its own that
bobs, with the cairn it has balanced. It is drawn BIG times the size it has in
the comic's 480 x 300 box, whose corner is BOX."""
import trailkit  # noqa: F401
import kit
from floating_stones import stone, things
from floating_stones.stone import Stone
from heights_hours import EVENING
from kinds import THING
from kit import Shape, hue

BIG, BOX = 1.3, (1488, 500)
STONE = Stone(BOX[0] + 240 * BIG, BOX[1] + 74 * BIG, 182 * BIG, 32 * BIG, 140 * BIG, 58)
CAIRN = ((40, 19, 1), (29, 15, -2), (19, 12, 1.5), (11, 8, 0))


def cairn(camera, unit, row):
    away = camera.away_at(row)
    k = BIG * away / camera.focal
    s, up = Shape("cairn", 3), 0.0
    for i, (wide, high, lean) in enumerate(CAIRN):
        s.use(hue(("#d8cce4", "#c3b4d8", "#e4dbec", "#cdbfe0")[i], second="#f6f0fb", mottle=0.2, grain=14, worn=0.3, vary=0.02))
        s.ball((lean * k, 0, (up + high / 2) * k), wide / 2 * k, (1, 0.9, high / wide), 4, 0.07)
        up += high - 1.6
    kit.stand(s.mesh(), (*camera.spot(unit, away), 0.004), index=THING)


def build(camera, look_only=False):
    stone.lay(camera, STONE)
    stone.meadow(camera, STONE, 2000 if look_only else 45_000, 0.028)
    cairn(camera, *STONE.seen(0.66, -0.1))
    things.crystals(camera, STONE, 0.40, 0.24, 0.30, 1)
    stone.cloud_light()
    EVENING.light()
    return camera
