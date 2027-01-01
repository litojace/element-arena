"""The Plaza's map board: two posts, a framed board under a shingled roof.
The map, its icons, the pin and the sign's words are drawn on it live
(plaza-scene.ts mapBoard); here is what holds them."""
import plazakit  # noqa: F401
import kit
from game_view import UP, UNIT
from kinds import THING
from kit import Shape

from . import palette as P

# Where the live map lies (px from the anchor): plaza-scene.ts.
MAP = dict(x0=-66, x1=66, top=-134, bottom=-51)
ROOF = dict(half=78, eaves=-138, ridge=-171)


def z(py):
    """The height of a thing drawn `py` px above the board's foot."""
    return -py / UP


def board(_key):
    s = Shape("board")
    post = kit.timber("#8e5d36", P.BARK_DARK, bump=0.2, worn=0, vary=0)
    frame = kit.timber("#c98d55", P.WOOD_DARK, bump=0.2, worn=0, vary=0)
    s.use(post)
    for x in (-0.62, 0.62):
        s.box((x, 0.03, z(-140) / 2), (0.092, 0.092, z(-140)), 0.014)
        s.box((x, 0.03, 0.03), (0.13, 0.13, 0.06), 0.014)
    x0, x1, top, low, rim = MAP["x0"] / UNIT, MAP["x1"] / UNIT, z(MAP["top"]), z(MAP["bottom"]), 0.085
    s.use(kit.hue("#7e8f58", mottle=0.1, worn=0, vary=0)).box((0, -0.03, (top + low) / 2), (x1 - x0 + 0.05, 0.03, top - low + 0.05), 0.004)
    s.use(frame)
    for h in (top + rim / 2, low - rim / 2):
        s.box((0, -0.055, h), (x1 - x0 + 2 * rim, 0.085, rim), 0.014)
    s.use(kit.timber("#bf824b", P.WOOD_DARK, bump=0.2, worn=0, vary=0))
    for x in (x0 - rim / 2, x1 + rim / 2):
        s.box((x, -0.058, (top + low) / 2), (rim, 0.095, top - low + rim * 2.0), 0.014)
    s.use(kit.hue("#d9b26a", rough=0.4, worn=0.2, vary=0))
    for x in (x0 - rim / 2, x1 + rim / 2):
        for h in (top + rim / 2, low - rim / 2):
            s.ball((x, -0.108, h), 0.017, (1, 0.6, 1), 2)
    roof(s)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def roof(s):
    """A gable that faces us: a plain field for the sign's words between two
    bargeboards, shingles on its slopes behind."""
    half, eaves, ridge = ROOF["half"] / UNIT, z(ROOF["eaves"]), z(ROOF["ridge"])
    s.use(kit.timber("#2f827c", "#1f625f", bump=0.2, worn=0, vary=0))
    s.slab([(-half + 0.05, eaves), (half - 0.05, eaves), (0, ridge - 0.02)], -0.13, 0.10)
    tiles = [kit.hue(c, mottle=0.10, bump=0.3, worn=0.12, vary=0) for c in ("#33877f", "#2c7a74", "#3b938a")]
    rows, n = 10, 2
    for hand in (-1, 1):
        for i in range(rows):
            u0 = i / rows
            for k in range(n):
                x, h = hand * half * (1 - u0 - 0.5 / rows), eaves + (ridge - eaves) * (u0 + 0.5 / rows)
                lean = hand * -0.36
                s.use(tiles[(i + k * 2) % 3]).box((x * 1.0, -0.10 + 0.095 * k, h + 0.022 + 0.004 * ((i + k) % 2)), (half / rows * 1.32, 0.091, 0.030), 0.008, (0, -lean, 0))
    s.use(tiles[1]).box((0, -0.05, ridge + 0.02), (0.085, 0.21, 0.040), 0.014)
