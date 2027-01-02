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
# The nautilus: how wide it begins, how far round it goes (radians), how fast it
# opens, and over how much of its end it flares into its mouth, and how much. It
# stays clear of the islands and the rings round them (104 px from each middle).
COIL = dict(first=11.0, whole=8 * np.pi + 0.50, opens=0.115, flare=(2.6, 0.045))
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


def coil():
    """How far from its middle the shell's line lies, all the way round: two
    rows, the way walked (radians) and the distance (px)."""
    c = COIL
    way = np.linspace(-2 * np.pi, c["whole"] + 2 * np.pi, 4000)
    last, much = c["flare"]
    return way, c["first"] * np.exp(c["opens"] * way + much * np.clip(way - c["whole"] + last, 0, last) ** 2)


def nautilus(u, v):
    """A shell's spiral, with the walls of its rooms. 0 to 1."""
    whole, (ways, radii) = COIL["whole"], coil()
    r, turn = np.hypot(u, v) + 1e-3, np.arctan2(v, u)
    # Which time round the line passes nearest, and how far off it is there.
    walked = np.interp(r, radii, ways)
    way = turn + 2 * np.pi * np.round((walked - turn) / (2 * np.pi))
    off = np.where((way >= 0) & (way <= whole), r - np.interp(way, ways, radii), 99)
    line = groove(off, 3.2)
    # Between one coil and the next, each room's wall bows back a little.
    along = turn + 2 * np.pi * np.floor((walked - turn) / (2 * np.pi))
    near, far = (np.interp(along + k * 2 * np.pi, ways, radii) for k in (0, 1))
    across = np.clip((r - near) / (far - near), 0, 1)
    bowed = along + 0.42 * np.sin(np.pi * across)
    ends, room = whole - 2 * np.pi, 0.36
    wall = np.abs(bowed - np.round(bowed / room) * room) * r
    # The last room is the one it lived in: open, and a third of the way round.
    inside = smooth(3.0, 4.0, along) * smooth(ends - 1.15, ends - 1.25, bowed)
    # Its mouth: the lip leans back from the outer edge to the coil in one curve.
    lip = ends - 0.55 * (1 - across) ** 2 + 0.10 * np.sin(np.pi * across)
    mouth = groove((along - lip) * r * 0.9, 3.2) * (np.abs(along - ends) < 1.0)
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
