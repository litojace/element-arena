"""The canyon's ground: a shelf of warm sand in low dunes, that the wind laid
round the stones and beside its own two lanes; dry pans at its corners; the
land behind it and the stream bed below."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn
from game_view import place
from sand import cracked, ripples

from . import palette as P
from .wind import lanes, wind

F = np.float32
SQUASH = 0.65

BACK = 17          # where the back cliff's foot stands
LEDGE = 62         # how high the ledge above it lies
UPPER = 172        # and the land above the second cliff
SECOND = -74       # where that one stands
RIM = 28           # how high the rims to the sides are
FAR = -138         # where the last mesas stand
FRONT = 938        # where the shelf breaks off
STREAM = -104      # how low the dry stream lies

# Where water stood last, away from the lanes people fight in: x, y, how far
# it reached (px).
PANS = (168, 116, 118), (1436, 792, 128), (1392, 84, 74), (214, 822, 84)
# From one dune's crest to the next (px), how much of that is its lee, and how
# high it stands (drawn px).
DUNE, LEE, DUNE_HIGH = 395, 0.24, 6.0


def noise(x, y, wide, seed, octaves=4):
    """Noise lying on the ground: blobs `wide` px across, as deep as the camera squashes them."""
    return wn.at(x, y / SQUASH, wide, 400 + seed, octaves)


def level(x, y):
    """The lie of the land without its small forms, in drawn px."""
    side = np.maximum(smooth(-52, -66, x), smooth(1652, 1666, x))
    up = RIM * side + 12 * np.maximum(smooth(-200, -520, x), smooth(1800, 2120, x))
    up = np.maximum(up, LEDGE * smooth(BACK - 48, BACK - 58, y))
    up = np.maximum(up, UPPER * smooth(SECOND - 78, SECOND - 90, y))
    return up + (STREAM - up) * smooth(FRONT - 30, FRONT - 22, y)


def on(x, y):
    """Where a thing stands on the land."""
    a, b = np.array([[x]], F), np.array([[y]], F)
    return tuple(float(v) for v in place(x, y, float(level(a, b)[0, 0])))


def dunes(x, y, layout):
    """Broad low dunes, their crests across the wind: how much of its warm
    slope and of its cool lee each point has (0 to 1), how high it lies, and
    how far along the wind it is (px), for the ripples that follow them."""
    deep = y / SQUASH
    along = x + 0.58 * deep + (noise(x, y, 620, 40, 2) - 0.5) * 520 + (noise(x, y, 170, 41, 2) - 0.5) * 46
    clear = np.ones_like(x)
    for o in layout["cover"]:
        # A crest bends round a stone, and the wind keeps its foot bare.
        away = np.hypot(x - o["x"] - o["w"] / 2, deep - (o["y"] + o["h"] * 0.8) / SQUASH)
        along = along + 105 * np.exp(-((away / 135) ** 2))
        clear = np.minimum(clear, smooth(48, 115, away))
    outside = -lanes(x, y, layout["hazards"])
    clear = np.minimum(clear, smooth(2, 46, outside))
    t = along / DUNE
    t = t - np.floor(t)
    crest = 1 - LEE
    # A crest runs out here and there, and others begin beside it.
    tall = smooth(0.30, 0.56, noise(x, y, 340, 42, 3))
    warm = smooth(crest * 0.30, crest * 0.97, t) * smooth(crest + 0.022, crest - 0.006, t)
    cool = smooth(crest - 0.006, crest + 0.022, t) * smooth(1.06, crest + 0.03, t)
    high = np.where(t < crest, t / crest, (1 - t) / LEE)
    high = high * high * (3 - 2 * high)
    return warm * (0.35 + 0.65 * tall), cool * tall * (0.25 + 0.75 * clear), high * tall * clear * DUNE_HIGH, along


def pans(x, y):
    ragged = (noise(x, y, 60, 15) - 0.5) * 60
    return np.maximum.reduce([smooth(r, r * 0.62, np.hypot(x - a, (y - b) / SQUASH) + ragged) for a, b, r in PANS])


def shelf(x, y, layout, up):
    """The sand people stand on: its color, and its height."""
    broad, mid, fine = noise(x, y, 420, 10), noise(x, y, 110, 11), noise(x, y, 26, 12)
    up = up + (broad - 0.5) * 2.4 + (mid - 0.5) * 1.2
    colour = mix(rgb(P.SAND), rgb(P.SAND_LIT), 0.30 * smooth(0.36, 0.64, broad * 0.65 + mid * 0.35))
    warm, cool, high, along = dunes(x, y, layout)
    up = up + high
    colour = mix(mix(colour, rgb(P.SAND_LIT), warm * 0.85), rgb(P.SAND_SHADE), cool * 0.66)
    # Red dust from the cliffs lies deeper toward the edges, and the sand is banked there.
    edge = np.minimum.reduce([x + 30, 1630 - x, y - 4, 940 - y])
    near = smooth(95, 0, edge + (mid - 0.5) * 80) * smooth(-30, 0, edge)
    colour = mix(colour, rgb(P.SAND_DEEP), near * 0.55)
    up = up + 7 * smooth(34, 0, edge + (fine - 0.5) * 22) * smooth(-24, -4, edge)
    # Small ripples climb the dunes, their crests along the dunes' own.
    dry = pans(x, y)
    small = ripples(along + (mid - 0.5) * 60 + (fine - 0.5) * 7, 13.5, 0.72)
    here = (0.25 + 0.75 * smooth(0.40, 0.60, noise(x, y, 190, 17))) * (1 - dry) * (1 - 0.6 * cool)
    colour = colour * (1 + here * (0.042 * smooth(0.55, 0.95, small) - 0.047 * smooth(0.34, 0.0, small)))[..., None]
    up = up + small * here * 0.35
    return dried(x, y, dry, fine, mid, colour, up)


def dried(x, y, dry, fine, mid, colour, up):
    """Clay that dried in plates: curled a little at their rims, which catch
    the light, with dark cracks between them."""
    at = x + (fine - 0.5) * 8
    crack, rim = cracked(at, y, 26, 5), cracked(at - 1.6, y + 1.6, 26, 5)
    plate = mix(rgb(P.CLAY), rgb(P.CLAY_LIT), 0.65 * smooth(0.35, 0.65, mid))
    plate = mix(plate, rgb(P.CLAY_LIT) * 1.05, np.clip(rim - crack, 0, 1) * 0.6)
    colour = mix(colour, plate, dry * 0.85)
    # The cracks reach further than the plates do, and thin out.
    return mix(colour, rgb(P.CRACK), crack * smooth(0.05, 0.75, dry) * 0.80), up - crack * dry * 1.6


def lie(x, y, layout, dressed):
    """Height and color of the whole land at these points."""
    ground = level(x, y)
    colour, up = shelf(x, y, layout, ground)
    low = smooth(-60, -90, ground)
    # Down there a stream ran: smooth silt along its bend, deeper color on its banks.
    broad, mid = noise(x, y, 420, 10), noise(x, y, 110, 11)
    bed = np.abs(y - 1180 - 90 * np.sin(x / 420) - (broad - 0.5) * 160)
    stream = mix(mix(rgb(P.WASH), rgb(P.WASH_DEEP), 0.55 * smooth(90, 260, bed)), rgb(P.WASH_LIT), smooth(0.3, 0.7, mid) * smooth(130, 40, bed))
    colour = mix(colour, stream, low)
    if dressed:
        colour, up = wind(x, y, layout["hazards"], colour, up)
    return up.astype(F), (colour * (0.97 + 0.06 * noise(x, y, 26, 12)[..., None])).astype(F)
