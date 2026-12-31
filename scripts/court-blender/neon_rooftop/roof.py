"""The roof people stand on: big concrete slabs laid on their pedestals, no two
quite alike; tarred patches, faded paint, damp round what stands there, and
puddles in the hollows that hold a little of the signs' light."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from game_view import place
from sand import cracked

from . import palette as P
from .fittings import laid
from .rails import rails

F = np.float32
SQUASH = 0.65

BACK = 17          # where the parapet's foot stands
EDGE = 24          # how far the roof goes on past the court at its sides
FRONT = 926        # where it ends toward us
STREET = -470      # how low the street lies (drawn px)

# A slab is square on the roof: so wide, and as deep as the camera squashes it.
WIDE = 100
DEEP = WIDE * SQUASH
# Where water stands: x, y, how far it reached (px). Never where a rail runs.
PUDDLES = (186, 126, 34), (1446, 170, 40), (296, 604, 36), (1322, 474, 32), (690, 806, 38), (386, 326, 24), (1206, 566, 20), (980, 560, 17), (1420, 806, 30), (870, 150, 27), (108, 420, 22), (1104, 836, 20), (642, 210, 16)
# Where the roof was mended: slabs taken out for a strip of tarred sheet (columns, rows).
MENDED = (2, 5, 2, 1), (12, 3, 1, 2), (9, 11, 2, 1), (5, 1, 1, 1), (14, 8, 1, 2)
# The painted walk round the roof: how far in it runs (px), and how wide it is.
WALK, LINE = 62, 5


def noise(x, y, wide, seed, octaves=4):
    return wn.at(x, y / SQUASH, wide, 700 + seed, octaves)


def roll(i, j, k):
    """A number of its own for each slab, 0 to 1."""
    return np.modf(np.abs(np.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453))[0]


def on(x, y, up=0.0):
    return tuple(float(v) for v in place(x, y, up))


def slabs(x, y, colour):
    """Each slab's own tone, its joints, its worn rim that takes the light."""
    u, v = x / WIDE, (y - 10) / DEEP
    i, j = np.floor(u), np.floor(v)
    a, b = (u - i) * WIDE, (v - j) * DEEP
    tone = roll(i, j, 1)
    colour = mix(colour, rgb(P.SLAB_LIT), 0.80 * smooth(0.60, 1, tone))
    colour = mix(colour, rgb(P.SLAB_DARK), 0.75 * smooth(0.34, 0, tone))
    colour = mix(colour, rgb(P.SLAB_WARM), 0.75 * smooth(0.55, 1, roll(i, j, 2)))
    # A slab that settled leans: one side of it lies a little in the shade.
    lean, dip = roll(i, j, 3) - 0.5, roll(i, j, 4) - 0.5
    colour = colour * (1 + 0.07 * lean * (a / WIDE - 0.5) + 0.07 * dip * (b / DEEP - 0.5))[..., None]
    fine = (noise(x, y, 9, 1, 3) - 0.5) * 2.6 + (noise(x, y, 34, 2, 2) - 0.5) * 1.2
    near = np.minimum(np.minimum(a, WIDE - a), np.minimum(b, DEEP - b) * 1.25)
    # Corners break off sooner than sides.
    corner = np.hypot(np.minimum(a, WIDE - a), np.minimum(b, DEEP - b) / SQUASH)
    chipped = smooth(5 + 9 * roll(i, j, 5), 3, corner + fine) * (roll(i, j, 6) > 0.45)
    gap = np.maximum(smooth(2.7, 1.2, near + fine * 0.5), chipped)
    lit = np.minimum(a, b * 1.25)
    lip = smooth(1.6, 2.8, lit + fine * 0.4) * smooth(6.2, 3.4, lit + fine * 0.4) * (1 - gap)
    far = np.minimum(WIDE - a, (DEEP - b) * 1.25)
    under = smooth(6.0, 2.6, far + fine * 0.4) * (1 - gap)
    colour = mix(mix(colour, rgb(P.LIP), lip * 0.40), rgb(P.DAMP), under * 0.30)
    # Here and there one has cracked right through.
    broke = (roll(i, j, 7) > 0.86) * smooth(0.40, 0.55, noise(x, y, 120, 3, 2))
    crack = cracked(x + fine * 3, y + fine * 2, 64, 11)
    gap = np.maximum(gap, crack * broke * 0.75)
    return mix(colour, rgb(P.JOINT), gap * 0.80), -1.3 * gap


def mended(x, y, colour, up):
    """Tarred sheet where slabs were taken out: smooth, its seam rolled down."""
    for i, j, m, n in MENDED:
        cx, cy = (i + m / 2) * WIDE, 10 + (j + n / 2) * DEEP
        out = np.maximum(np.abs(x - cx) - m * WIDE / 2, (np.abs(y - cy) - n * DEEP / 2) * 1.25) + (noise(x, y, 40, 5, 2) - 0.5) * 5
        body = smooth(0.8, -0.8, out + 4)
        sheet = mix(rgb(P.PATCH), rgb(P.PATCH_LIT), smooth(0.35, 0.65, noise(x, y, 60, 6)))
        sheet = sheet * (1 + 0.10 * smooth(-10, -6, out) * smooth(-4, -6, out) - 0.14 * smooth(-13, -11, out) * smooth(-8, -11, out))[..., None]
        colour, up = mix(colour, sheet, body * 0.92), up * (1 - body)
    return colour, up


def painted(x, y, colour):
    """The walk's line round the roof and the ring round the tank: old road
    paint, worn off wherever feet and water went."""
    inside = np.minimum(np.minimum(x - WALK, 1600 - WALK - x), np.minimum(y - WALK * 0.8, 900 - WALK * 0.8 - y))
    line = smooth(LINE, LINE - 1.4, np.abs(inside)) * 1.0
    r = np.hypot(x - 800, (y - 452) / SQUASH)
    turn = np.arctan2((y - 452) / SQUASH, x - 800) / (2 * np.pi) * 18
    ring = smooth(4.4, 3.0, np.abs(r - 158)) * smooth(0.30, 0.27, np.abs(turn - np.round(turn)))
    worn = smooth(0.34, 0.62, noise(x, y, 46, 7) * 0.6 + noise(x, y, 11, 8, 3) * 0.4)
    return mix(colour, rgb(P.PAINT), np.maximum(line, ring) * (0.16 + 0.50 * worn))


def water(x, y):
    """How deep each point lies in a puddle: below 0 it is dry. Each is a few
    hollows run together, its shore wandering in and out."""
    shore = (noise(x, y, 46, 9, 2) - 0.5) * 26 + (noise(x, y, 17, 10, 2) - 0.5) * 7
    out = np.full(x.shape, -1e3, F)
    for n, (a, b, r) in enumerate(PUDDLES):
        hollows = [r - np.hypot((x - a) / 1.25, (y - b) / SQUASH)]
        for k in range(3):
            turn, off = 2 * np.pi * (k / 3 + 0.3 * roll(n, k, 11)), r * (0.75 + 0.5 * roll(n, k, 12))
            hollows.append(r * (0.36 + 0.34 * roll(n, k, 13)) - np.hypot((x - a - 1.4 * off * np.cos(turn)) / 1.25, (y - b) / SQUASH - 0.8 * off * np.sin(turn)))
        out = np.maximum(out, 5 * np.logaddexp.reduce([h / 5 for h in hollows]))
    return out + shore * smooth(-60, -10, out)


def streaks(x, y):
    """The signs over the parapet, seen in each puddle: a soft band of light
    from its far shore toward us, rocked by the ripples. (tone, how strong)."""
    for n, (a, b, r) in enumerate(PUDDLES):
        near = (np.abs(x - a) < 3 * r) & (np.abs(y - b) < 1.5 * r)
        if not near.any():
            continue
        down = (y - b) / (r * SQUASH)
        for k in range(2):
            tone = (P.CYAN, P.ROSE, P.AMBER)[(n + 2 * k) % 3]
            at = a + r * (1.3 * (k - 0.5) + 0.5 * (roll(n, k, 8) - 0.5))
            rock = 0.9 * np.sin(y / 1.9 + 3 * k) + 0.7 * np.sin(y / 4.3 + n)
            wide = (0.22 + 0.10 * roll(n, k, 9)) * r * (1 + 0.20 * down)
            yield rgb(tone), np.exp(-(((x + rock - at) / wide) ** 2)) * smooth(1.15, -0.9, down) * near * 0.50


def puddles(x, y, colour, up):
    """Still water: the night sky in it, paler toward its far side."""
    deep = water(x, y)
    colour = mix(colour, rgb(P.DAMP), 0.50 * smooth(-26, -2, deep) * smooth(4, 0, deep))
    # Which way the shore lies: the far side looks at the open sky.
    far = np.clip((water(x, y + 14) - water(x, y - 14)) / 40 + 0.5, 0, 1)
    pale = smooth(30, 2, deep) * (0.2 + 0.8 * far)
    sky = mix(rgb(P.PUDDLE), rgb(P.PUDDLE_SKY), np.clip(0.80 * pale + 0.22 * smooth(0.40, 0.70, noise(x / 3, y, 60, 12, 2)), 0, 1))
    for tone, much in streaks(x, y):
        sky = mix(sky, tone, much * smooth(0, 7, deep))
    body, rim = smooth(-0.6, 1.8, deep), smooth(-0.4, 1.4, deep) * smooth(4.6, 2.0, deep)
    colour = mix(mix(colour, sky, body * 0.90), rgb(P.LIP), rim * 0.26)
    return colour, up * (1 - body)


def stained(x, y, layout, colour):
    """Years of rain: broad cloudy marks, soot, damp where a wall stands near."""
    broad, mid = noise(x, y, 460, 20), noise(x, y, 130, 21)
    colour = mix(colour, rgb(P.SLAB_LIT), 0.42 * smooth(0.50, 0.72, broad * 0.6 + mid * 0.4))
    colour = mix(colour, rgb(P.DAMP), 0.34 * smooth(0.50, 0.30, broad * 0.6 + mid * 0.4))
    edge = np.minimum.reduce([x + EDGE, 1600 + EDGE - x, (y - BACK) * 1.2, (FRONT - y) * 1.2])
    colour = mix(colour, rgb(P.DAMP), 0.50 * smooth(64, 0, edge + (mid - 0.5) * 60))
    for o in layout["cover"]:
        away = np.hypot(np.maximum(0, np.abs(x - o["x"] - o["w"] / 2) - o["w"] / 2), np.maximum(0, np.abs(y - o["y"] - o["h"] / 2) - o["h"] / 2) / SQUASH)
        colour = mix(colour, rgb(P.DAMP), 0.34 * smooth(34, 0, away + (mid - 0.5) * 30))
    return colour


def signlight(x, y, colour):
    """What falls on the roof from the signs over the parapet: faint, and only
    along the back."""
    for at, wide, tone, k in ((330, 250, P.ROSE, 0.19), (800, 240, P.CYAN, 0.22), (1270, 250, P.ROSE, 0.15)):
        there = np.exp(-(((x - at) / wide) ** 2)) * smooth(230, 20, y)
        colour = mix(colour, np.clip(colour * 0.55 + rgb(tone) * 0.55, 0, 1), there * k * 2)
    return colour


def roof(x, y, layout, dressed):
    colour = np.broadcast_to(rgb(P.SLAB), (*x.shape, 3)).astype(F)
    colour, up = slabs(x, y, colour)
    colour, up = mended(x, y, colour, up)
    colour = stained(x, y, layout, painted(x, y, colour))
    colour, up = puddles(x, y, colour, up)
    colour, up = laid(x, y, colour, up)
    if dressed:
        colour, up = rails(x, y, layout["hazards"], colour, up)
    return signlight(x, y, colour), up


def lie(x, y, layout, dressed):
    """The roof, and far below it the street."""
    x, y = x.astype(F), y.astype(F)
    colour, up = roof(x, y, layout, dressed)
    # It ends under the rims, so that its own drop stays behind the walls.
    off = (x < 8 - EDGE) | (x > 1592 + EDGE) | (y > FRONT - 8) | (y < BACK - 30)
    return np.where(off, STREET, up), np.where(off[..., None], rgb("#3b3f5c"), colour)
