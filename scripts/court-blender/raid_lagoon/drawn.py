"""What a hand drew in the arena's floor, and what it pressed into its edge: a
great nautilus, a wavy line round it, a fan in each corner, pebbles and shells
along the walls. All of it lies flat and close to the sand's own color: the
game draws its rings, islands and warnings on top. Distances are px of ground."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from . import palette as P

F = np.float32
SQUASH = 0.65
WIDE, DEEP = 1600.0, 900 / SQUASH
# The nautilus: where it begins and ends from its middle, and how fast it opens.
# It stays clear of the islands and the rings round them (104 px from each middle).
COIL = dict(first=13.0, last=280.0, opens=0.12)
LINE = 92        # how far from the walls the wavy line runs
BORDER = 6, 32   # the band of pebbles; the tide comes up to px 36
PEBBLE = 17.0    # from one to the next


def groove(off, half=2.4):
    return smooth(half, half * 0.35, np.abs(off))


def fingers(off):
    """Three fingers side by side."""
    return np.maximum.reduce([groove(off - 8), groove(off), groove(off + 8)])


def chance(i, k):
    return np.modf(np.abs(np.sin(i * 127.1 + k * 74.7) * 43758.5453))[0]


def nautilus(u, v):
    """A shell's spiral, with the walls of its rooms. 0 to 1."""
    c = COIL
    r, turn = np.hypot(u, v) + 1e-3, np.arctan2(v, u)
    whole = np.log(c["last"] / c["first"]) / c["opens"]
    # Which time round the line passes nearest, and how far off it is there.
    walked = np.log(r / c["first"]) / c["opens"]
    rounds = np.round((walked - turn) / (2 * np.pi))
    way = np.clip(turn + 2 * np.pi * rounds, 0, whole)
    off = np.where(np.abs(way - turn - 2 * np.pi * rounds) < 1e-3, r - c["first"] * np.exp(c["opens"] * way), 99)
    line = np.maximum(groove(off, 3.2), 0.6 * groove(off + 10) * (way > whole - 8))
    # Between one coil and the next, each room's wall bows back a little.
    inner = np.floor((walked - turn) / (2 * np.pi))
    along = turn + 2 * np.pi * inner
    across = (walked - along) / (2 * np.pi)
    bowed = along + 0.55 * np.sin(np.pi * across)
    room = 0.36
    wall = np.abs(bowed - np.round(bowed / room) * room) * r
    ends = whole - 2 * np.pi
    inside = smooth(3.0, 4.0, along) * smooth(ends - 0.10, ends - 0.16, bowed)
    # Its mouth, where the line ends: one clean edge that bulges outward.
    mouth = groove((along - ends - 0.30 * np.sin(np.pi * np.clip(across, 0, 1))) * r * 0.9, 3.2) * (np.abs(along - ends) < 0.7)
    return np.maximum.reduce([line, 0.62 * groove(wall, 2.2) * inside, mouth])


def fan(a, b):
    """A scallop drawn in a corner, its foot toward it. `a`, `b`: px in from both walls."""
    a, b = a - 62, b - 62
    r, turn = np.hypot(a, b) + 1e-3, np.arctan2(b, a) - np.pi / 4
    open_, ribs = 0.92, 6
    step = 2 * open_ / ribs
    beside = np.abs(turn - np.round(turn / step) * step) * r
    edge = 92 + 7 * np.abs(np.cos(np.pi * turn / step))
    ray = groove(beside, 2.3) * smooth(14, 18, r) * smooth(edge, edge - 3, r)
    rim = groove(r - edge, 2.8)
    return np.maximum(ray, rim) * smooth(open_ + 0.03, open_, np.abs(turn))


def pressed(edge, along, long, colour, up):
    """Pebbles in a row along the walls, a small scallop now and then."""
    row, count = (BORDER[0] + BORDER[1]) / 2, np.round(long / PEBBLE)
    gap = long / count
    i = np.floor(along / gap)
    shell = np.mod(i, 7) == 3
    u = along - (i + 0.5) * gap - np.where(shell, 0, 2.5 * (chance(i, 2) - 0.5))
    v = edge - row - np.where(shell, 0, 7 * (chance(i, 3) - 0.5))
    a, b = np.where(shell, 9.6, 4.6 + 2.6 * chance(i, 4)), np.where(shell, 9.0, 4.2 + 2.0 * chance(i, 5))
    lean = np.where(shell, 0, (chance(i, 6) - 0.5) * 1.4)
    u, v = u + lean * v * 0.5, v
    out = np.hypot(u / a, v / b)
    clear = (along > 46) & (along < long - 46)
    stone = np.stack([rgb(c) for c in P.PRESSED]).astype(F)[(chance(i, 7) * len(P.PRESSED)).astype(int).clip(0, len(P.PRESSED) - 1)]
    shelly = np.stack([rgb(c) for c in P.PRESSED_SHELLS]).astype(F)[np.mod(np.floor(i / 7), 3).astype(int)]
    ribs = 0.5 + 0.5 * np.cos(np.arctan2(u, v + b * 0.9) * 19)
    shelly = shelly * (1 - 0.16 * ribs)[..., None]
    thing = np.where(shell[..., None], shelly, stone) * (1.05 - 0.14 * np.clip(out, 0, 1))[..., None]
    lies = smooth(1.03, 0.90, out) * clear
    bed = smooth(1.5, 1.0, out) * clear
    colour = mix(mix(colour, rgb(P.DRAWN), 0.62 * bed), thing, lies)
    return colour, up + 1.5 * np.sqrt(np.clip(1 - out * out, 0, 1)) * lies


def draw(x, y, colour, up, fades):
    """Everything drawn, on the floor's sand. `fades`: where time has worn it, 0 to 1."""
    v = y / SQUASH
    sides, ends = np.minimum(x, WIDE - x), np.minimum(v, DEEP - v)
    edge = np.minimum(sides, ends)
    flank = sides < ends
    along, long = np.where(flank, v, x), np.where(flank, DEEP, WIDE)
    lines = nautilus(x - WIDE / 2, v - DEEP / 2)
    bend = np.round(long / 92)
    wave = fingers(edge - LINE - 9 * np.sin(2 * np.pi * bend * along / long))
    lines = np.maximum(lines, 0.72 * wave * smooth(188, 200, np.maximum(sides, ends)))
    lines = np.maximum(lines, 0.85 * fan(sides, ends))
    lines = np.maximum(lines, 0.8 * np.maximum(groove(edge - BORDER[0] + 2, 1.8), groove(edge - BORDER[1] - 1, 1.8)))
    lines = lines * (1 - 0.55 * fades)
    colour = mix(colour, rgb(P.DRAWN), 0.48 * lines)
    return pressed(edge, along, long, colour, up - 2.2 * lines)
