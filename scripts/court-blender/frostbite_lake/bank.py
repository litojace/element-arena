"""What stands on the bank behind the wall: lamps, a snowman, a sled, and the
cabin in its clearing."""
import math

import courtkit  # noqa: F401
import kit
import lamps
import numpy as np
from kinds import LAMP, THING
from kit import Shape

from . import ground, skins, snow
from . import palette as P
from .ground import on

LAMPS = 120, 610, 1100, 1490
LAMP_Y, SNOWMAN = -10, (1196, -16)
SLED, CABIN = (742, -20), (392, -66)


def wood(axis="z"):
    return skins.skin(P.WOOD, P.WOOD_DARK, wood=axis, bump=0.5, worn=0.25)


def standing(shape, x, y, size=1.0, turn=0.0, index=THING, **capped):
    """A thing on the bank; `capped`: with snow on it, as snow.cap takes it."""
    body = kit.stand(shape.mesh(), on(x, y), size, turn, index)
    for mesh in snow.cap(f"{shape.name}-snow", [body], **capped) if capped else ():
        kit.stand(mesh, (0, 0, 0), index=THING)
    return body


def lamp_post(x):
    """A post, a bracket, and a lantern hanging from it by its ring."""
    s = Shape("lamp-post", x)
    s.use(wood()).box((0, 0, 0.36), (0.062, 0.062, 0.80), 0.010)
    s.use(wood("x")).box((0.10, 0, 0.70), (0.30, 0.044, 0.044), 0.008)
    s.use(wood()).tube([(0.03, 0, 0.56), (0.14, 0, 0.69)], 0.014, 6)
    iron = skins.skin(P.IRON, rough=0.5, worn=0.3)
    s.use(iron).tube([(0.19, 0, 0.69), (0.19, 0, 0.625)], 0.007, 6)
    s.lathe([(0.012, 0.64), (0.075, 0.585), (0.080, 0.575), (0.0, 0.575)], 4, (0.19, 0, 0), smooth=False)
    s.box((0.19, 0, 0.405), (0.115, 0.115, 0.022), 0.004)
    for sx in (-1, 1):
        for sy in (-1, 1):
            s.tube([(0.19 + sx * 0.045, sy * 0.045, 0.41), (0.19 + sx * 0.045, sy * 0.045, 0.58)], 0.006, 5)
    standing(s, x, LAMP_Y, thick=0.036, fine=0.006, level=0.7, from_up=ground.BANK + 52, seed=x % 9)
    glass = Shape("lamp-light", x)
    glass.use(skins.skin(P.GLOW, worn=0, mottle=0.02, glow=1.5, crease=0)).box((0.19, 0, 0.492), (0.080, 0.080, 0.150), 0.008)
    kit.stand(glass.mesh(), on(x, LAMP_Y), index=LAMP)
    a, b, c = on(x, LAMP_Y)
    lamps.light((a + 0.19, b - 0.16, c + 0.44), 1.7, P.GLOW, 0.05)


def snowman():
    s = Shape("snowman", 2)
    white = skins.snow()
    s.use(white).ball((0, 0, 0.17), 0.205, (1.06, 1, 0.94), 4, 0.05)
    s.ball((0.01, 0, 0.43), 0.148, (1.04, 1, 0.94), 4, 0.05)
    s.ball((0, 0, 0.645), 0.112, (1.04, 1, 0.97), 4, 0.03)
    coal = skins.skin(P.COAL, worn=0)
    s.use(coal)
    face = lambda a, z, r, c: (r * math.sin(a), -r * math.cos(a), z + c)
    for a in (-0.36, 0.36):
        s.ball(face(a, 0.645, 0.106, 0.030), 0.0165, (1, 0.7, 1.15), 2)
    for k in range(5):
        a = (k - 2) * 0.17
        s.ball(face(a, 0.645, 0.110, -0.040 + 0.020 * abs(k - 2) ** 1.3 * 0.55), 0.0085, n=2)
    for z in (0.37, 0.46):
        s.ball((0.01, -0.150, z), 0.015, n=2)
    s.use(skins.skin(P.CARROT, worn=0.1, mottle=0.08)).tube([(0, -0.095, 0.648), (0.01, -0.150, 0.642), (0.018, -0.205, 0.634)], [0.020, 0.013, 0.002], 8)
    # A scarf wound round its neck, one end down its front.
    red = skins.skin(P.SCARF, P.SCARF_DARK, grain=40, worn=0, bump=0.5)
    s.use(red).tube([(0.118 * math.cos(a), 0.118 * math.sin(a), 0.553 + 0.008 * math.sin(a * 2)) for a in [k * kit.TAU / 24 for k in range(25)]], 0.028, 8, about=(0, 0, 1))
    s.tube([(0.070, -0.112, 0.553), (0.078, -0.150, 0.520), (0.084, -0.162, 0.45), (0.088, -0.166, 0.385)], [0.026, 0.027, 0.028, 0.030], 8)
    # Twigs for arms, a bucket for a hat.
    s.use(skins.skin(P.BARK, worn=0))
    for side, lift in ((-1, 0.17), (1, 0.10)):
        hand = (side * 0.36, -0.03, 0.47 + lift)
        s.tube([(side * 0.12, 0, 0.46), (side * 0.25, -0.02, 0.48 + lift * 0.5), hand], [0.013, 0.011, 0.007], 6)
        for dx, dz in ((0.05, 0.05), (0.065, 0.0), (0.02, 0.07)):
            s.tube([hand, (hand[0] + side * dx, hand[1], hand[2] + dz)], [0.007, 0.004], 5)
    s.use(skins.skin("#5b7fae", "#47668f", rough=0.5, worn=0.5)).lathe([(0.085, 0.725), (0.080, 0.74), (0.066, 0.865), (0.060, 0.870), (0.0, 0.870)], 20)
    kit.stand(s.mesh(), on(*SNOWMAN), 0.92, index=THING)


def sled():
    """Two runners turned up in front, a seat of slats, its cord lying on the snow."""
    s = Shape("sled", 1)
    s.use(skins.skin("#c8533f", "#93372f", wood="x", worn=0.35))
    for y in (-0.11, 0.11):
        s.tube([(-0.30, y, 0.02), (0.20, y, 0.02), (0.31, y, 0.05), (0.36, y, 0.13), (0.33, y, 0.18)], 0.016, 8)
        for x in (-0.20, 0.0, 0.18):
            s.box((x, y, 0.065), (0.022, 0.022, 0.09), 0.004)
    s.use(skins.skin(P.WOOD_PALE, P.WOOD, wood="x", worn=0.3))
    for k in range(4):
        s.box((-0.03, -0.108 + k * 0.072, 0.118), (0.60, 0.062, 0.020), 0.005)
    s.use(skins.skin("#8f7d63", worn=0)).tube([(0.335, -0.11, 0.17), (0.44, -0.16, 0.02), (0.56, -0.10, 0.012), (0.60, 0.02, 0.012), (0.47, 0.08, 0.02), (0.335, 0.11, 0.17)], 0.007, 6)
    standing(s, *SLED, 1.0, 0.18, thick=0.022, fine=0.006, level=0.8, from_up=ground.BANK + 7)


def _windows(s, at, wide, tall, y):
    s.use(skins.skin(P.GLOW, "#ffdc96", worn=0, mottle=0.03, glow=1.1, crease=0)).box((at, y, 0.27), (wide, 0.02, tall), 0.002)
    s.use(wood("x")).box((at, y - 0.016, 0.27 + tall / 2), (wide + 0.05, 0.03, 0.022), 0.004).box((at, y - 0.022, 0.27 - tall / 2), (wide + 0.06, 0.045, 0.022), 0.004)
    s.use(wood())
    for dx in (-wide / 2, 0, wide / 2):
        s.box((at + dx, y - 0.014, 0.27), (0.020 if dx else 0.011, 0.026, tall), 0.003)
    s.use(wood("x")).box((at, y - 0.013, 0.27), (wide, 0.016, 0.010), 0.002)


def cabin():
    """Of logs laid on each other, their ends crossed at the corners; a stone
    chimney; lamplight in its windows."""
    wide, deep, high, roof = 1.05, 0.66, 0.46, 0.40
    s = Shape("cabin", 3)
    log, n = 0.058, 8
    for k in range(n):
        z = log * (k + 0.5)
        s.use(skins.skin(("#8f6242", "#9b6c49", "#845939")[k % 3], P.WOOD_DARK, wood="x", bump=0.6, worn=0.25))
        for y in (-deep / 2, deep / 2):
            s.tube([(-wide / 2 - 0.05, y, z), (wide / 2 + 0.05, y, z)], log * 0.53, 9)
        s.use(skins.skin("#8a5f40", P.WOOD_DARK, wood="y", bump=0.6, worn=0.25))
        for x in (-wide / 2, wide / 2) if k < n - 1 else ():  # the last would stick out of the roof
            s.tube([(x, -deep / 2 - 0.05, z + log * 0.5), (x, deep / 2 + 0.05, z + log * 0.5)], log * 0.53, 9)
    s.use(wood("x"))
    for x in (-wide / 2, wide / 2):  # its gables
        s.add([(x, -deep / 2, high), (x, deep / 2, high), (x, 0, high + roof)], [(0, 1, 2) if x > 0 else (2, 1, 0)])
    s.use(skins.skin("#6d4a35", P.WOOD_DARK, wood="y"))
    over = 0.09
    for side in (-1, 1):
        y, z = side * (deep / 2 + over), high - over * roof / (deep / 2)
        x = wide / 2 + over
        s.add([(-x, y, z), (x, y, z), (x, 0, high + roof), (-x, 0, high + roof), (-x, y, z - 0.035), (x, y, z - 0.035)], [(0, 1, 2, 3) if side < 0 else (3, 2, 1, 0), (4, 5, 1, 0) if side < 0 else (0, 1, 5, 4)])
    y = -deep / 2 - log * 0.5
    s.use(skins.skin("#4f7f8c", "#3a626f", wood="z", worn=0.3)).box((0.02, y - 0.004, 0.185), (0.19, 0.03, 0.37), 0.006)
    s.use(wood()).box((-0.085, y - 0.014, 0.19), (0.026, 0.034, 0.39), 0.004).box((0.125, y - 0.014, 0.19), (0.026, 0.034, 0.39), 0.004)
    s.use(wood("x")).box((0.02, y - 0.016, 0.385), (0.25, 0.036, 0.028), 0.004)
    s.use(skins.skin(P.STRAW[0], worn=0.2)).ball((0.085, y - 0.03, 0.19), 0.010, n=2)
    for at in (-0.31, 0.34):
        _windows(s, at, 0.17, 0.15, y - 0.004)
    a, b, c = on(*CABIN)
    standing(s, *CABIN, thick=0.055, level=0.55, from_up=68, fine=0.008)
    chimney()
    for at in (-0.31, 0.34):
        lamps.light((a + at, b - deep / 2 - 0.20, c + 0.22), 1.1, P.GLOW, 0.05)


def chimney():
    """Of laid stones, through the roof's near side, warm and bare of snow but for its rim."""
    s, r = Shape("chimney", 5), np.random.default_rng(3)
    tones = [skins.skin(c, P.SLATE_DARK, bump=0.5, worn=0.4) for c in (P.SLATE, P.SLATE_LIT, "#8c8b9c")]
    x, y, wide, deep = 0.30, -0.06, 0.17, 0.15
    for k in range(9):
        split = float(r.uniform(0.35, 0.65)) * wide
        for x0, x1 in ((0, split), (split, wide)):
            s.use(tones[int(r.integers(3))]).box((x - wide / 2 + (x0 + x1) / 2, y, 0.66 + k * 0.048), (x1 - x0 - 0.005, deep, 0.043), 0.010)
    s.use(tones[0]).box((x, y, 0.66 + 9 * 0.048), (wide + 0.04, deep + 0.04, 0.035), 0.010)
    s.use(skins.skin(P.COAL, worn=0)).box((x, y, 0.66 + 9 * 0.048 + 0.018), (wide - 0.05, deep - 0.05, 0.012), 0.002)
    # Snow on its rim, melted away round the smoke.
    top = 0.66 + 9 * 0.048 + 0.022
    for dx, dy, w, d in ((0, 0.075, 0.20, 0.035), (0, -0.075, 0.20, 0.035), (-0.085, 0, 0.035, 0.16), (0.085, 0, 0.035, 0.16)):
        s.use(skins.snow()).box((x + dx, y + dy, top), (w, d, 0.028), 0.013)
    standing(s, *CABIN)


def wood_pile():
    """Split logs in rows beside the cabin, under their own snow."""
    s, r = Shape("wood-pile", 4), np.random.default_rng(6)
    for row in range(3):
        for k in range(7 - row):
            x = (k - (6 - row) / 2) * 0.082
            s.use(skins.skin(P.WOOD, P.WOOD_DARK, wood="y")).tube([(x, -0.12, 0.04 + row * 0.072), (x, 0.12, 0.04 + row * 0.072)], 0.040, 9)
            s.use(skins.skin(P.WOOD_PALE, "#a87a4e", worn=0)).tube([(x, -0.128, 0.04 + row * 0.072), (x, -0.120, 0.04 + row * 0.072)], float(r.uniform(0.030, 0.034)), 9)
    standing(s, CABIN[0] - 92, CABIN[1] + 20, 1.0, thick=0.045, level=0.5, from_up=14)


def build():
    for x in LAMPS:
        lamp_post(x)
    snowman()
    sled()
    cabin()
    wood_pile()
