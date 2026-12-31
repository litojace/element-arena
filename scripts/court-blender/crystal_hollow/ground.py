"""The hollow's floor: a shelf of cave rock polished in low, broad ledges, that
bend round its crystals and its still pools as an agate's bands do; the lake
bed round it, and the ledge behind."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from game_view import place

from . import palette as P

F = np.float32
SQUASH = 0.65

BACK = 17            # where the back wall's foot stands
LEDGE = 46           # how high the ledge above it lies
SHORE = -98          # where that ledge ends, at the upper lake
UPPER_LAKE = 30      # how high its water lies
FAR = -196           # where the hall's far wall stands
FRONT = 938          # where the shelf breaks off
LAKE = -72           # how low the lake round it lies
SIDE = 20            # how far past the court's sides the shelf goes on
BED = 22             # how deep the lakes are

# Where the rock split, and how wide (px): bare cracks, and healed ones.
CRACKS = (420, 330, 640, 250, 2.2), (980, 380, 1230, 330, 2.2), (700, 640, 960, 700, 2.4), (250, 520, 420, 470, 2.0), (1240, 560, 1400, 640, 2.2), (150, 240, 300, 180, 2.0)
HEALED = (150, 640, 400, 760, 3.6), (1190, 150, 1450, 210, 3.6), (590, 130, 790, 200, 3.4), (850, 740, 1060, 800, 3.5), (560, 470, 700, 540, 3.4), (930, 300, 1050, 380, 3.4), (1330, 400, 1480, 330, 3.5), (200, 420, 330, 370, 3.4)

# Still water on the shelf: x, y, how far it reaches (px). Where today's lies.
POOLS = (118, 812, 50), (560, 812, 38), (1010, 116, 42), (1500, 100, 36), (1180, 812, 44), (360, 104, 34), (1494, 560, 30), (92, 330, 28)
POOL_DEEP = 5.0
WATER = -1.6         # how far under the floor its surface lies
# The miners' lamps on the ledge: x, y (finds.py stands them there).
LAMPS = (-560, -58), (318, -52), (1290, -54), (1960, -52)
STEP = 3.0           # how high a ledge stands (drawn px)


def noise(x, y, wide, seed, octaves=4):
    return wn.at(x, y / SQUASH, wide, 700 + seed, octaves)


def level(x, y):
    """The lie of the land without its ledges, in drawn px."""
    up = np.where(y < BACK - 40, LEDGE, 0.0) * smooth(BACK - 48, BACK - 58, y)
    up = up + (UPPER_LAKE - BED - up) * smooth(SHORE + 5, SHORE - 5, y + (noise(x, y, 90, 30) - 0.5) * 14)
    out = np.maximum.reduce([smooth(-SIDE + 4, -SIDE - 4, x), smooth(1596 + SIDE, 1604 + SIDE, x), smooth(FRONT - 30, FRONT - 22, y)]) * smooth(BACK - 40, BACK - 36, y)
    return up + (LAKE - BED - up) * out


def on(x, y):
    """Where a thing stands on the land."""
    a, b = np.array([[x]], F), np.array([[y]], F)
    return tuple(float(v) for v in place(x, y, float(level(a, b)[0, 0])))


def pools(x, y):
    """How far inside a pool's edge each point lies, in px of ground (less than none: outside)."""
    ragged = (noise(x, y, 46, 15, 3) - 0.5) * 26
    return np.maximum.reduce([r - np.hypot(x - a, (y - b) / SQUASH) + ragged for a, b, r in POOLS])


def lie_of(x, y, cover):
    """What the ledges follow: each whole number of it is another edge. Rock
    breaks, so an edge runs ragged: in long bites, short ones and chips."""
    for wide, far, seed in ((120, 62, 23), (44, 22, 24), (15, 6, 25)):
        x, y = x + (noise(x, y, wide, seed, 2) - 0.5) * far, y + (noise(x, y, wide, seed + 5, 2) - 0.5) * far * SQUASH
    deep = y / SQUASH
    t = noise(x, y, 600, 20, 2) * 6.6 + noise(x, y, 210, 21, 2) * 0.8
    for k, o in enumerate(cover):
        away = np.hypot(x - o["x"] - o["w"] / 2, deep - (o["y"] + o["h"] * 0.7) / SQUASH)
        t = t + 1.25 * np.exp(-((away / 118) ** 2))
    for a, b, r in POOLS:
        t = t - 1.1 * np.exp(-((np.hypot(x - a, (y - b) / SQUASH) / (r * 2.2)) ** 2))
    return t


def ledges(x, y, cover):
    """Which ledge each point is on, how far (px) it lies from the edge in
    front of it and from the foot of the next, and how plain they are there."""
    t = lie_of(x, y, cover)
    steep = np.hypot(lie_of(x + 1, y, cover) - t, (lie_of(x, y + SQUASH, cover) - t))
    steep = np.maximum(steep, 0.0022)
    i = np.floor(t)
    return i, (t - i) / steep, (i + 1 - t) / steep, smooth(0.36, 0.52, noise(x, y, 300, 22, 3))


def worn(x, y):
    """Where feet have polished it: the middle, and from start to start."""
    way = np.abs(y - 450 - 22 * np.sin(x / 170 + 0.6)) / 62
    path = smooth(1.5, 0.3, way) * smooth(90, 260, x) * smooth(1510, 1340, x)
    round_ = smooth(1.25, 0.45, np.hypot((x - 800) / 330, (y - 450) / 205))
    return np.maximum(path * 0.8, round_)


def fissure(x, y, line, seed):
    """A crack that ran from one place to another: how near its middle each
    point is, 1 to 0; it is widest halfway and thins out to its ends."""
    x0, y0, x1, y1, wide = line
    ax, ay, bx, by = x0, y0 / SQUASH, x1, y1 / SQUASH
    long = np.hypot(bx - ax, by - ay)
    u, v = (bx - ax) / long, (by - ay) / long
    p, q = x - ax, y / SQUASH - ay
    along, off = (p * u + q * v) / long, q * u - p * v
    off = off + (noise(x, y, 120, seed, 2) - 0.5) * 80 + (noise(x, y, 30, seed + 1, 2) - 0.5) * 16
    there = np.clip(np.minimum(along, 1 - along) * 4, 0, 1)
    return smooth(wide * there + 0.4, wide * there * 0.25, np.abs(off)) * smooth(0, 0.12, there)


def shelf(x, y, layout, up):
    broad, mid, small, fine = noise(x, y, 420, 10), noise(x, y, 110, 11), noise(x, y, 46, 16), noise(x, y, 17, 12)
    i, edge, foot, plain = ledges(x, y, layout["cover"])
    trodden = worn(x, y)
    tones = np.stack([rgb(c) for c in P.FLOOR])
    colour = tones[np.mod(i * 7 + 3, len(tones)).astype(int)]
    # From one edge to the next a ledge tips a little: lighter toward its lip.
    colour = colour * (1.05 - 0.13 * smooth(0, 95, edge) * plain)[..., None]
    # Rock is never one color: clouds in it, blots, and a fine grain.
    colour = mix(colour, rgb(P.FLOOR_DEEP), 0.46 * smooth(0.50, 0.72, mid * 0.6 + small * 0.4) * (1 - 0.6 * trodden))
    colour = mix(colour, rgb(P.FLOOR_WORN), trodden * (0.26 + 0.34 * smooth(0.35, 0.65, mid)) + 0.20 * smooth(0.55, 0.75, small))
    colour = mix(colour, rgb(P.STAIN), 0.34 * smooth(0.58, 0.78, noise(x, y, 240, 13)))
    colour = colour * ((0.84 + 0.32 * broad) * (0.94 + 0.12 * fine))[..., None]
    bold = plain * (1 - 0.30 * trodden)
    # Fine lines run along a ledge, as in an agate cut across.
    wander = edge + (fine - 0.5) * 3
    for at, wide, tone, much in ((10, 1.8, P.AGATE, 0.55), (15.5, 1.1, P.AGATE_DARK, 0.50), (21, 2.6, P.AGATE, 0.38), (30, 1.3, P.AGATE_DARK, 0.38)):
        colour = mix(colour, rgb(tone), much * bold * smooth(wide, wide * 0.3, np.abs(wander - at)) * smooth(0.36, 0.6, noise(x, y, 130, 40 + int(at), 3)))
    # Old cracks, some of them healed with pale crystal.
    crack, healed = (np.maximum.reduce([fissure(x, y, line, seed + 4 * k) for k, line in enumerate(lines)]) for lines, seed in ((CRACKS, 60), (HEALED, 90)))
    colour = mix(colour, rgb(P.FOOT), 0.50 * crack)
    colour = mix(colour, rgb(P.VEIN), 0.72 * healed)
    # A ledge's edge catches the light; the one under it lies in its shade.
    colour = mix(colour, rgb(P.FOOT), bold * (0.62 * smooth(1.0, 3.0, foot) * smooth(7.5, 3.5, foot) + 0.34 * smooth(26, 3, foot)))
    colour = mix(colour, rgb(P.LIP), 0.72 * bold * np.maximum(smooth(4.2, 1.0, edge), smooth(2.8, 0.8, foot)))
    up = up + STEP * bold * np.maximum(smooth(5.0, 0.0, foot), smooth(150, 0, edge)) + (small - 0.5) * 1.3 - 0.9 * crack
    # Darker toward the walls and the shelf's edges.
    rim = np.minimum.reduce([x + SIDE, 1600 + SIDE - x, y - 4, 934 - y])
    colour = mix(colour, rgb(P.FLOOR_DEEP), 0.62 * smooth(120, 0, rim + (mid - 0.5) * 90))
    return hollowed(x, y, fine, colour, up)


def hollowed(x, y, fine, colour, up):
    """The pools' basins, with the pale rim that still water leaves."""
    inside = pools(x, y)
    damp = smooth(-26, -4, inside)
    colour = colour * (1 - 0.20 * damp)[..., None]
    rim = smooth(-8.5, -5.5, inside) * smooth(1.0, -1.5, inside)
    colour = mix(colour, rgb(P.RIM), 0.80 * rim * (0.6 + 0.6 * fine))
    colour = mix(colour, rgb(P.BED), smooth(-0.5, 4, inside))
    return colour, up * (1 - damp) + 1.5 * rim - POOL_DEEP * smooth(-1.0, 7, inside)


def crystal_lights(cover):
    """What the cover throws on the floor at its feet: x, y, reach (px), color, how much."""
    return [(o["x"] + o["w"] / 2, o["y"] + o["h"] * 0.86, o["w"] * 0.95, P.LIGHT_OF[hue], 0.52) for o, hue in zip(cover, P.PAIRS) if P.LIGHT_OF[hue]]


def ledge_lights():
    """The lamps' warm rounds on the ledge behind."""
    return [(x + 14, y + 4, 105, P.LAMPLIGHT, 0.80) for x, y in LAMPS]


def shone_on(x, y, lights, colour):
    """The soft light that things throw on the ground at their feet."""
    for a, b, reach, tone, much in lights:
        away = np.hypot(x - a, (y - b) / SQUASH) / reach
        colour = mix(colour, rgb(tone), much * np.exp(-(away ** 2)) * (0.85 + 0.3 * noise(x, y, 60, 70, 3)))
    return colour


def lie(x, y, layout, dressed):
    """Height and color of the whole land at these points."""
    ground = level(x, y)
    colour, up = shelf(x, y, layout, ground)
    if dressed:
        colour = shone_on(x, y, crystal_lights(layout["cover"]), colour)
    outside = np.maximum(smooth(-6, -20, ground), smooth(BACK - 40, BACK - 50, y))
    rock = mix(rgb(P.SLATE.top), rgb(P.SLATE.dust), smooth(0.35, 0.65, noise(x, y, 80, 14)))
    colour = mix(colour, shone_on(x, y, ledge_lights(), rock * 0.86), outside)
    return mix(up[..., None], ground[..., None], outside)[..., 0].astype(F), (colour * (0.97 + 0.06 * noise(x, y, 22, 12)[..., None])).astype(F)
