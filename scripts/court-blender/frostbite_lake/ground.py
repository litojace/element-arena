"""The snowfield: broad drifts the wind laid round the cover and the lake,
paths packed by many feet, and the lie of the land all round."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from game_view import place
from sand import ripples

from . import lake
from . import palette as P

F = np.float32
SQUASH = 0.65

WALL = 17           # where the front of the back wall stands
BANK = 36           # how high the bank behind it lies
FOREST = -52        # where the wood begins
LAST = -84          # where the land ends: the peaks stand before the drop
FRONT = 908         # where the court's front bank breaks off
FIELD = -34         # how low the field below it lies
CLEARED = 17        # how high the banks cleared to its sides stand
RIM = 5             # how much higher the land at its sides lies

# From one drift's crest to the next (px), how much of that is its lee, and
# how high it stands (drawn px).
DRIFT, LEE, DRIFT_HIGH = 430, 0.30, 4.0
# Where people walk: between the start places, the lake and the corners. The
# court is the same turned half round, and so are its paths.
HALF = (
    ((30, 466), (150, 457), (260, 450), (380, 446), (520, 452), (650, 452)),
    ((260, 250), (300, 330), (362, 404), (440, 448)),
    ((260, 650), (312, 574), (372, 504), (446, 456)),
    ((260, 250), (380, 298), (520, 320), (640, 352)),
    ((80, 160), (170, 210), (260, 250)),
)
PATHS = HALF + tuple(tuple((1600 - x, 900 - y) for x, y in p) for p in HALF)


def noise(x, y, wide, seed, octaves=4):
    """Noise lying on the ground: blobs `wide` px across, as deep as the camera squashes them."""
    return wn.at(x, y / SQUASH, wide, 700 + seed, octaves)


def ploughed(x, y):
    """The bank of snow cleared to each side of the court: cut steep toward
    us, blown out flat behind, higher here and lower there (drawn px)."""
    out = np.maximum(-x, x - 1600)
    begins = 4 + 15 * (noise(x * 0, y, 84, 24, 3) - 0.35) + 5 * (noise(x * 0, y, 22, 25, 2) - 0.5)
    high = CLEARED * (0.45 + 1.15 * noise(x * 0 + 9, y, 120, 26, 3)) * (0.86 + 0.28 * noise(x, y, 30, 27, 3))
    return high * smooth(0, 15, out - begins) * smooth(95, 18, out - begins) * smooth(FRONT + 2, FRONT - 40, y)


def level(x, y):
    """The lie of the land without its small forms, in drawn px."""
    wide = noise(x, y, 260, 20, 3) - 0.5
    edge = np.maximum(-x, x - 1600)
    side = smooth(4, 50, edge) * RIM + ploughed(x, y)
    up = side + 26 * smooth(180, 760, edge) + wide * 18 * smooth(60, 200, edge)
    bank = smooth(WALL - 14, WALL - 20, y)
    behind = BANK + wide * 14 * smooth(-4, -40, y)
    up = up + (np.maximum(up, behind) - up) * bank
    up = np.where(y < LAST, -900, up)
    # Toward us a last low bank, then a step down to the field.
    lip = FRONT + (noise(x, y * 0, 120, 22, 3) - 0.5) * 9
    up = up + 9 * smooth(-22, -5, y - lip) * smooth(6, -2, y - lip) * smooth(40, -10, edge)
    down = smooth(0, 11, y - lip)
    return up + (FIELD + wide * 20 * smooth(30, 160, y - lip) - up) * down


def on(x, y):
    """Where a thing stands on the land."""
    a, b = np.array([[x]], F), np.array([[y]], F)
    return tuple(float(v) for v in place(x, y, float(level(a, b)[0, 0])))


def along(line, x, y):
    """How far each point lies from a line of points (px on the ground seen
    flat), and how far along it."""
    near, far = np.full(x.shape, 1e9, F), np.zeros(x.shape, F)
    so_far = 0.0
    for (ax, ay), (bx, by) in zip(line, line[1:]):
        dx, dy = bx - ax, by - ay
        long = float(np.hypot(dx, dy))
        u = np.clip(((x - ax) * dx + (y - ay) * dy) / long**2, 0, 1)
        d = np.hypot(x - ax - u * dx, y - ay - u * dy)
        far = np.where(d < near, so_far + u * long, far)
        near = np.minimum(near, d)
        so_far += long
    return near, far


def _side(line, x, y):
    """Which side of the line's general run each point lies on (-1 or 1)."""
    near, side = np.full(x.shape, 1e9, F), np.ones(x.shape, F)
    for (ax, ay), (bx, by) in zip(line, line[1:]):
        dx, dy = bx - ax, by - ay
        u = np.clip(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        d = np.hypot(x - ax - u * dx, y - ay - u * dy)
        side = np.where(d < near, np.sign((x - ax) * dy - (y - ay) * dx), side)
        near = np.minimum(near, d)
    return side


def drifts(x, y, layout):
    """Broad low drifts across the wind: how much of its lit slope and of its
    blue lee each point has (0 to 1), how high it lies, how far along the wind."""
    deep = y / SQUASH
    at = x * 0.92 - 0.46 * deep + (noise(x, y, 640, 40, 2) - 0.5) * 640 + (noise(x, y, 190, 41, 2) - 0.5) * 60
    clear = smooth(14, 110, np.minimum.reduce([y, x, 1600 - x]))  # none by the walls
    round_ = [(o["x"] + o["w"] / 2, o["y"] + o["h"] * 0.8, 130, 46, 112) for o in layout["cover"]]
    round_ += [(h["x"], h["y"], 250, h["radius"] + 34, h["radius"] + 110) for h in layout["hazards"]]
    for cx, cy, bend, bare, free in round_:
        away = np.hypot(x - cx, (y - cy) / (SQUASH if bend < 200 else 1))
        at = at + 96 * np.exp(-((away / bend) ** 2))
        clear = np.minimum(clear, smooth(bare, free, away))
    t = at / DRIFT
    t = t - np.floor(t)
    top = 1 - LEE
    tall = smooth(0.34, 0.58, noise(x, y, 330, 42, 3))  # crests run out, others begin
    lit = smooth(top * 0.25, top * 0.97, t) * smooth(top + 0.016, top - 0.004, t)
    lee = smooth(top - 0.006, top + 0.05, t) * smooth(1.05, top + 0.02, t)
    high = np.where(t < top, t / top, (1 - t) / LEE)
    high = high * high * (3 - 2 * high)
    # A thin bright lip where the crest breaks over.
    lip = smooth(top - 0.030, top - 0.006, t) * smooth(top + 0.006, top - 0.004, t) * tall * clear
    return lit * (0.35 + 0.65 * tall) * (0.4 + 0.6 * clear) + 0.5 * lip, lee * tall * clear, high * tall * clear * DRIFT_HIGH, at


def trodden(x, y):
    """How packed the snow is at each point (0 to 1), and the prints in it
    (0 to 1): two rows of feet down each path, no two steps alike."""
    packed, print_ = np.zeros_like(x), np.zeros_like(x)
    ragged = (noise(x, y, 34, 30, 3) - 0.5) * 13
    wander = (noise(x, y, 150, 31, 2) - 0.5) * 26
    for k, line in enumerate(PATHS):
        d, s = along(line, x + wander, y - wander * 0.5)
        ends = smooth(0, 60, s) * smooth(0, 60, sum(np.hypot(b[0] - a[0], b[1] - a[1]) for a, b in zip(line, line[1:])) - s)
        packed = np.maximum(packed, smooth(15, 4, d + ragged) * (0.25 + 0.75 * ends))
        side = _side(line, x + wander, y - wander * 0.5)
        for lane, off in ((0, -3.2), (1, 3.2)):
            step = s / 21.0 + 0.5 * lane + 0.37 * k
            i = np.floor(step)
            odd = np.modf(np.abs(np.sin(i * 12.9898 + k * 78.233 + lane * 3.1) * 43758.5453))[0]
            foot = np.hypot((step - i - 0.5 + 0.12 * (odd - 0.5)) * 21.0 / 4.6, (d * side - off - odd * 2) / 2.7)
            print_ = np.maximum(print_, smooth(1.15, 0.55, foot) * (0.45 + 0.55 * odd) * ends)
    return packed, print_


def field(x, y, layout, up, dressed):
    """The snow people stand on: its color, and its height."""
    broad, mid, fine = noise(x, y, 420, 10), noise(x, y, 110, 11), noise(x, y, 26, 12)
    up = up + (broad - 0.5) * 3.0 + (mid - 0.5) * 1.4
    lit, lee, high, at = drifts(x, y, layout)
    up = up + high
    colour = mix(rgb(P.SNOW), rgb(P.SNOW_LIT), 0.35 * smooth(0.36, 0.64, broad * 0.65 + mid * 0.35))
    colour = mix(mix(colour, rgb(P.SNOW_LIT), np.clip(lit * 0.42, 0, 1)), rgb(P.SNOW_LEE), lee * 0.34)
    # The wind's small marks run along the drifts, here and there.
    small = ripples(at + (fine - 0.5) * 11, 21.0, 0.78)
    # They break off and begin again: short scales, never long rings.
    here = smooth(0.50, 0.66, noise(x, y, 120, 17)) * smooth(0.38, 0.58, noise(x, y, 40, 18, 3)) * (1 - 0.7 * lee)
    colour = colour * (1 + here * (0.030 * smooth(0.55, 0.95, small) - 0.034 * smooth(0.30, 0.0, small)))[..., None]
    up = up + small * here * 0.4
    packed, feet = trodden(x, y)
    colour = mix(colour, rgb(P.TROD), packed * 0.62)
    colour = mix(colour, rgb(P.TROD_DEEP), feet * 0.50)
    up = up - packed * 1.4 - feet * 1.5
    bank = smooth(3, 14, ploughed(x, y))
    colour = mix(colour, rgb(P.SNOW_LIT), bank * 0.75)
    # Snow lies deeper, and bluer, against the banks.
    edge = np.minimum.reduce([x + 6, 1606 - x, y - 12, FRONT - y])
    near = smooth(70, 0, edge + (mid - 0.5) * 60) * smooth(-24, 4, edge)
    return mix(colour, rgb(P.SNOW_LEE), near * 0.45), up + 4 * smooth(30, 0, edge + (fine - 0.5) * 18) * smooth(-20, 0, edge)


def lie(x, y, layout, dressed):
    """Height and color of the whole land at these points."""
    land = level(x, y)
    colour, up = field(x, y, layout, land, dressed)
    up = np.where(y < LAST, land, up)
    if dressed:
        colour, up = lake.shore(x, y, layout["hazards"], colour, up, noise)
    return up.astype(F), np.clip(colour, 0, 1).astype(F)
