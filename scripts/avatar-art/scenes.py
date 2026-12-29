"""
What is behind (and before) the champions of the painted avatars (paint.py):
each function returns a whole 768 px picture, or paints over the one given.
"""
import numpy as np

from brush import SIZE, Color, Spot, blur, clouds, disc, filled, grid, lay, lighten

ALL = (SIZE, SIZE)


def sky(top: Color, low: Color, edge: Color, seed: int = 4) -> np.ndarray:
    """A soft sky, darker toward the picture's round edge."""
    x, y = grid(ALL)
    down = np.clip(y / SIZE, 0, 1)[..., None]
    picture = np.array(top) * (1 - down) + np.array(low) * down
    far = np.clip(np.hypot(x / SIZE - 0.42, y / SIZE - 0.38) / 0.66, 0, 1) ** 2
    picture = lay(picture, edge, far * 0.85)
    return np.clip(picture + 0.045 * clouds(seed, 7, 22)[..., None], 0, 1)


def rays(picture: np.ndarray, x0: float, y0: float, count: int, color: Color, gain: float, turn: float = 0) -> np.ndarray:
    """Beams of light from a point, softer the further they reach."""
    x, y = grid(ALL)
    angle = np.arctan2(y - y0, x - x0) + turn
    beam = np.clip(np.cos(angle * count) * 1.6, 0, 1)
    fade = np.clip(1.15 - np.hypot(x - x0, y - y0) / 760, 0, 1)
    return lighten(picture, color, blur(beam, 4) * fade * gain)


def crystal(picture: np.ndarray, spot: Spot, soft: float, gain: float, turn: float = 0) -> np.ndarray:
    """A six-armed snowflake, with two barbs on each arm."""
    x, y = grid(ALL)
    dx, dy = (x - spot[0]) / spot[2], (y - spot[1]) / spot[2]
    mask = np.zeros(ALL, np.float32)
    for k in range(6):
        a = np.radians(turn + 60 * k)
        along, across = dx * np.cos(a) + dy * np.sin(a), np.abs(-dx * np.sin(a) + dy * np.cos(a))
        arm = (0.085 - across) * (along > 0) * (along < 1)
        barb = (0.07 - np.abs(along - across * 0.8 - 0.55)) * (across < 0.30) * (along > 0)
        mask = np.maximum(mask, np.clip(np.maximum(arm, barb) * spot[2] + 0.2, 0, 1))
    return lighten(picture, (1, 1, 1), blur(mask, soft) * gain)


def scattered(seed: int, count: int, small: float, big: float):
    """Places over the picture, near ones bigger: x, y, radius, how near."""
    rng = np.random.default_rng(seed)
    for near in np.sort(rng.random(count)):
        x, y = rng.random(2) * SIZE
        yield x, y, small + (big - small) * near**2, near


def snowfall() -> np.ndarray:
    """A quiet snowy evening: soft hills, slow flakes near and far."""
    x, _ = grid(ALL)
    y = grid(ALL)[1]
    picture = sky((0.33, 0.50, 0.86), (0.66, 0.80, 0.97), (0.17, 0.30, 0.66))
    for height, wave, color in (
        (520, 190, (0.55, 0.70, 0.94)),
        (610, 150, (0.72, 0.84, 0.99)),
    ):
        ridge = height + 26 * np.sin(x / wave + height)
        picture = lay(picture, color, np.clip((y - ridge) / 3, 0, 1) * 0.9)
    for fx, fy, r, near in scattered(11, 74, 2.5, 15):
        picture = lighten(picture, (1, 1, 1), blur(disc(ALL, (fx, fy, r)), 0.8 + 3.2 * near**3) * (0.5 + 0.4 * near))
    for spot, turn in (((78, 300, 38), 10), ((672, 208, 34), 24), ((690, 508, 30), 0)):
        picture = crystal(picture, spot, 1.1, 0.95, turn)
    return picture


def ice_burst() -> np.ndarray:
    """A bright, happy burst of cold light, with crystals flying out of it."""
    picture = sky((0.10, 0.62, 0.95), (0.20, 0.74, 0.98), (0.05, 0.30, 0.80), 9)
    picture = rays(picture, 384, 400, 9, (0.75, 0.97, 1.0), 0.62)
    for spot, turn in (
        ((92, 250, 46), 14), ((690, 330, 44), 40), ((128, 520, 30), 0),
        ((598, 128, 26), 20), ((70, 398, 18), 6), ((706, 470, 24), 32),
    ):
        picture = crystal(picture, spot, 0.9, 1.0, turn)
    for fx, fy, r, near in scattered(3, 34, 2, 7):
        picture = lighten(picture, (1, 1, 1), blur(disc(ALL, (fx, fy, r)), 1.0) * 0.85)
    return picture


def sunrise() -> np.ndarray:
    """Early sun in a pink sky, broad beams over soft clouds."""
    x, y = grid(ALL)
    picture = sky((0.98, 0.66, 0.60), (1.0, 0.86, 0.68), (0.80, 0.40, 0.46), 6)
    picture = lighten(picture, (1.0, 0.86, 0.50), blur(disc(ALL, (430, 130, 150)), 60) * 0.8)
    picture = rays(picture, 430, 130, 8, (1.0, 0.90, 0.60), 0.50, 0.2)
    for cx, cy, r in ((40, 560, 70), (120, 590, 84), (214, 620, 66), (560, 610, 70), (650, 570, 88), (744, 600, 80)):
        puff = blur(disc(ALL, (cx, cy, r)), 5)
        picture = lay(picture, (1.0, 0.80, 0.72), puff * 0.85)
        picture = lighten(picture, (1.0, 0.94, 0.84), puff * np.clip((cy - y) / r, 0, 1) * 0.8)
    return picture


def leaf(picture: np.ndarray, spot: Spot, turn: float, color: Color, plump: float = 0.42) -> np.ndarray:
    """A petal or a leaf in the air: lit half, shaded half."""
    t = np.linspace(0, np.pi, 20)
    half = np.stack([np.cos(t), -plump * np.sin(t)], 1)
    a = np.radians(turn)
    to_picture = np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]]) * spot[2]
    for side, dim in ((1, 1.0), (-1, 0.80)):
        points = np.concatenate([half * (1, side), [[1.0, 0.0]]]) @ to_picture + spot[:2]
        picture = lay(picture, np.array(color) * dim, filled(ALL, points) * 0.95)
    return picture


def petals() -> np.ndarray:
    """High noon in the orchard: a golden burst, blossom and leaves flying."""
    picture = sky((1.0, 0.76, 0.32), (1.0, 0.66, 0.34), (0.92, 0.42, 0.16), 12)
    picture = rays(picture, 384, 330, 10, (1.0, 0.95, 0.62), 0.58, 0.1)
    blossom, green = (1.0, 0.90, 0.88), (0.52, 0.76, 0.26)
    for spot, turn, color in (
        ((84, 300, 36), 30, blossom), ((150, 172, 30), -40, green),
        ((636, 176, 36), 65, blossom), ((700, 332, 30), 12, green),
        ((50, 432, 26), -15, blossom), ((548, 78, 26), 20, blossom),
        ((722, 452, 26), -50, blossom), ((226, 84, 24), 75, blossom),
    ):
        picture = leaf(picture, spot, turn, color, 0.62 if color == blossom else 0.42)
    return picture


def embers() -> np.ndarray:
    """The mouth of a furnace: red dark, a glow from below, sparks rising."""
    x, y = grid(ALL)
    picture = sky((0.46, 0.05, 0.10), (0.78, 0.16, 0.08), (0.24, 0.02, 0.08), 8)
    heat = np.clip((y - 330) / 440, 0, 1) ** 1.4 * (0.75 + 0.25 * clouds(21, 9, 14))
    picture = lighten(picture, (1.0, 0.46, 0.10), np.clip(heat, 0, 1) * 0.75)
    smoke = np.clip(clouds(5, 6, 26) * 0.6, 0, 1) * np.clip((420 - y) / 420, 0, 1)
    picture = lay(picture, (0.17, 0.02, 0.08), smoke * 0.7)
    for ex, ey, r, near in scattered(17, 60, 2, 9):
        glow = disc(ALL, (ex, ey, r * 2.6), r * 3) * 0.5
        picture = lighten(picture, (1.0, 0.40, 0.08), glow)
        rise = np.hypot((x - ex) / 0.62, (y - ey) / 1.35)
        picture = lighten(picture, (1.0, 0.86, 0.42), np.clip(r - rise + 0.5, 0, 1))
    return picture


# --- The Storm Twins' weather ------------------------------------------------


def zigzag(picture: np.ndarray, points, width: float, color: Color, gain: float = 1) -> np.ndarray:
    """A cartoon bolt: broad where it starts, a point where it strikes."""
    path = np.array(points, float)
    along = np.linspace(1, 0, len(path))[:, None]
    way = np.gradient(path, axis=0)
    side = np.stack([-way[:, 1], way[:, 0]], 1) / np.hypot(*way.T)[:, None] * width * along
    shape = filled(ALL, np.concatenate([path + side, (path - side)[::-1]]))
    picture = lighten(picture, color, blur(shape, 16) * 0.9 * gain)
    return lay(picture, np.array(color) * 0.35 + 0.65, shape * gain)


def rosy() -> np.ndarray:
    """A plain rose light, warmer from the upper left."""
    return lighten(sky((0.90, 0.68, 0.66), (0.80, 0.54, 0.55), (0.62, 0.38, 0.42), 19), (1.0, 0.82, 0.72), blur(disc(ALL, (190, 130, 150)), 90) * 0.5)


def rosy_beams() -> np.ndarray:
    """The same rose, in flat broad beams from behind him."""
    return rays(sky((0.92, 0.68, 0.66), (0.86, 0.58, 0.58), (0.72, 0.44, 0.47), 45), 384, 330, 9, (1.0, 0.84, 0.76), 0.42, 0.3)


def gilded() -> np.ndarray:
    """A gold glow round his crown, with sparks."""
    picture = sky((0.99, 0.72, 0.16), (0.93, 0.52, 0.08), (0.72, 0.32, 0.03), 71)
    picture = lighten(picture, (1.0, 0.90, 0.50), blur(disc(ALL, (384, 250, 210)), 70) * 0.7)
    for spot in ((122, 214, 40), (650, 190, 46), (84, 420, 26), (700, 420, 28), (212, 96, 26)):
        picture = star(picture, spot)
    return picture


def night() -> np.ndarray:
    """A deep, quiet night, a little moonlight in it, and far stars."""
    picture = sky((0.42, 0.36, 0.86), (0.60, 0.52, 0.94), (0.24, 0.18, 0.62), 22)
    picture = lighten(picture, (0.80, 0.76, 1.0), blur(disc(ALL, (384, 380, 230)), 90) * 0.4)
    for fx, fy, r, near in scattered(22, 26, 1.5, 4):
        picture = lighten(picture, (1.0, 0.96, 0.84), blur(disc(ALL, (fx, fy, r)), 0.8) * (0.4 + 0.5 * near))
    return picture


def night_beams() -> np.ndarray:
    """The same night, in flat broad beams from behind."""
    return rays(sky((0.44, 0.38, 0.90), (0.54, 0.46, 0.94), (0.28, 0.20, 0.68), 48), 384, 400, 9, (0.80, 0.76, 1.0), 0.42, 0.3)


def starlight() -> np.ndarray:
    """A violet evening, bright behind the moon, with sparks."""
    picture = sky((0.62, 0.42, 0.94), (0.74, 0.54, 0.98), (0.38, 0.20, 0.70), 74)
    picture = lighten(picture, (0.96, 0.88, 1.0), blur(disc(ALL, (384, 330, 210)), 70) * 0.55)
    for spot in ((150, 104, 30), (690, 300, 38), (112, 520, 24), (664, 560, 26), (392, 74, 22)):
        picture = star(picture, spot)
    return picture


def bubble(picture: np.ndarray, spot: Spot, gain: float = 1) -> np.ndarray:
    """A clear bubble: a thin rim, brighter below, and a glint."""
    x, y, r = spot
    rim = np.clip(disc(ALL, spot, 1.5) - disc(ALL, (x, y, r * 0.86), r * 0.10), 0, 1)
    picture = lighten(picture, (0.86, 1.0, 1.0), rim * 0.75 * gain)
    picture = lighten(picture, (0.70, 0.98, 0.96), disc(ALL, (x + r * 0.16, y + r * 0.30, r * 0.55), r * 0.5) * 0.30 * gain)
    return lighten(picture, (1, 1, 1), disc(ALL, (x - r * 0.36, y - r * 0.40, r * 0.17), 2) * 0.95 * gain)


def lagoon() -> np.ndarray:
    """A quiet green lagoon, daylight coming down, bubbles far off."""
    picture = sky((0.30, 0.80, 0.78), (0.10, 0.56, 0.66), (0.03, 0.32, 0.48), 20)
    picture = lighten(picture, (0.80, 1.0, 0.94), blur(disc(ALL, (330, 60, 210)), 90) * 0.45)
    for bx, by, r, near in scattered(20, 16, 5, 24):
        picture = bubble(picture, (bx, by, r), 0.4 + 0.4 * near)
    return picture


def lagoon_beams() -> np.ndarray:
    """Deep water at high tide, in flat broad beams from behind."""
    return rays(sky((0.06, 0.46, 0.66), (0.08, 0.56, 0.70), (0.03, 0.20, 0.44), 46), 384, 400, 9, (0.46, 0.92, 0.94), 0.45, 0.3)


def lagoon_sparkle() -> np.ndarray:
    """The lagoon on a bright day, with bubbles and sparks."""
    picture = sky((0.34, 0.86, 0.80), (0.16, 0.70, 0.74), (0.05, 0.44, 0.58), 72)
    picture = lighten(picture, (0.94, 1.0, 0.90), blur(disc(ALL, (384, 300, 220)), 80) * 0.45)
    for spot in ((84, 300, 26), (700, 226, 30), (664, 118, 18), (128, 190, 16), (728, 470, 20)):
        picture = bubble(picture, spot)
    for spot in ((170, 92, 28), (610, 60, 24), (60, 430, 22)):
        picture = star(picture, spot)
    return picture


def star(picture: np.ndarray, spot: Spot, gain: float = 1) -> np.ndarray:
    """A four-pointed spark."""
    x, y = grid(ALL)
    dx, dy = np.abs(x - spot[0]) / spot[2], np.abs(y - spot[1]) / spot[2]
    return lighten(picture, (1, 1, 1), blur(np.clip((1 - np.sqrt(dx) - np.sqrt(dy)) * 9, 0, 1), 0.8) * gain)


def thunderheads(picture: np.ndarray, puffs, lit: Color, dark: Color) -> np.ndarray:
    """Heaped clouds, lit from above."""
    _, y = grid(ALL)
    for cx, cy, r in puffs:
        puff = blur(disc(ALL, (cx, cy, r)), 4)
        shade = np.clip((y - cy + r * 0.7) / (1.5 * r), 0, 1)[..., None]
        picture = lay(picture, np.array(lit) * (1 - shade) + np.array(dark) * shade, puff * 0.9)
    return picture


HEAPED = ((20, 610, 100), (124, 668, 92), (640, 676, 96), (748, 600, 104), (30, 178, 66), (742, 196, 72), (690, 142, 46), (84, 140, 42))


def after_rain(high, low, deep, lit, dark) -> np.ndarray:
    """A calm sky after the rain, clouds far off, the last drops falling."""
    picture = sky(high, low, deep, 17)
    far = thunderheads(picture, HEAPED, lit, dark)
    picture = blur(far, 9)
    for fx, fy, r, near in scattered(23, 46, 2, 8):
        picture = lighten(picture, (0.90, 0.96, 1.0), blur(disc(ALL, (fx, fy, r)), 1 + 2.5 * near) * 0.55)
    return picture


def soft_storm() -> np.ndarray:
    """After the rain, a blue evening: Fizz stands off it."""
    return after_rain((0.32, 0.48, 0.84), (0.56, 0.72, 0.95), (0.16, 0.27, 0.62), (0.72, 0.84, 1.0), (0.38, 0.52, 0.86))


def pale_storm() -> np.ndarray:
    """After the rain, a pale gold morning: Crackle, deep blue, stands off it."""
    return after_rain((1.0, 0.86, 0.60), (1.0, 0.94, 0.78), (0.94, 0.70, 0.46), (1.0, 0.98, 0.92), (0.86, 0.78, 0.86))


def comic_storm(high, low, deep, ray, lit, dark, bolt) -> np.ndarray:
    """A comic's storm: hard-edged clouds and two broad bolts."""
    picture = sky(high, low, deep, 19)
    picture = rays(picture, 384, 380, 9, ray, 0.40, 0.2)
    picture = thunderheads(picture, HEAPED, lit, dark)
    picture = zigzag(picture, ((60, 214), (112, 300), (74, 312), (128, 410), (92, 418), (112, 500)), 15, bolt)
    return zigzag(picture, ((716, 236), (662, 318), (704, 330), (652, 420), (690, 428), (672, 506)), 15, bolt)


def bold_storm() -> np.ndarray:
    """Fizz's: yellow bolts in a blue storm."""
    return comic_storm((0.12, 0.30, 0.78), (0.24, 0.52, 0.94), (0.06, 0.15, 0.50), (0.50, 0.78, 1.0), (0.62, 0.80, 1.0), (0.24, 0.40, 0.84), (1.0, 0.86, 0.30))


def golden_storm() -> np.ndarray:
    """Crackle's: the same storm lit gold, its bolts pale blue."""
    return comic_storm((1.0, 0.68, 0.16), (1.0, 0.84, 0.36), (0.88, 0.46, 0.08), (1.0, 0.95, 0.66), (1.0, 0.96, 0.84), (0.90, 0.66, 0.44), (0.62, 0.90, 1.0))


def two_charges() -> np.ndarray:
    """Half the storm is blue, behind Fizz, and half gold, behind Crackle: each
    stands off the other's color. Sparks where they meet."""
    x, y = grid(ALL)
    gold = sky((1.0, 0.70, 0.14), (1.0, 0.86, 0.42), (0.86, 0.44, 0.06), 27)
    blue = sky((0.20, 0.62, 0.96), (0.12, 0.44, 0.90), (0.04, 0.20, 0.62), 28)
    seam = (x - 384) * 0.80 + (y - 384) * 0.60 + 22 * np.sin((y - x) / 62)
    share = np.clip(seam / 90 + 0.5, 0, 1)
    picture = lay(blue, gold, share)
    picture = lighten(picture, (1.0, 1.0, 0.92), np.exp(-((seam / 46) ** 2)) * 0.75)
    for spot in ((628, 120, 46), (704, 250, 28), (560, 58, 24), (62, 470, 30), (128, 610, 44), (200, 694, 24), (716, 540, 28), (52, 300, 20)):
        picture = star(picture, spot)
    return picture


# --- Lumiwick's: over the clouds, in a temper, at a feast -------------------


def cloudtops() -> np.ndarray:
    """A violet evening high up, soft clouds and sparks off its fire."""
    picture = sky((0.50, 0.40, 0.78), (0.88, 0.62, 0.80), (0.32, 0.22, 0.58), 31)
    picture = blur(thunderheads(picture, HEAPED, (0.96, 0.80, 0.90), (0.60, 0.44, 0.76)), 8)
    return sparked(picture, 32, 30)


def temper_beams() -> np.ndarray:
    """Flat broad beams of hot pink from behind it."""
    return rays(sky((0.92, 0.46, 0.64), (0.96, 0.60, 0.70), (0.62, 0.20, 0.46), 33), 384, 360, 9, (1.0, 0.82, 0.84), 0.44, 0.3)


def feast_night() -> np.ndarray:
    """A deep plum night, gold light behind it, sparks and stars."""
    picture = sky((0.44, 0.10, 0.34), (0.60, 0.16, 0.32), (0.24, 0.04, 0.22), 35)
    picture = lighten(picture, (1.0, 0.62, 0.22), blur(disc(ALL, (384, 360, 200)), 90) * 0.75)
    picture = sparked(picture, 36, 22)
    for spot in ((120, 190, 36), (92, 500, 26), (676, 540, 36), (236, 88, 22)):
        picture = star(picture, spot)
    return picture


def sparked(picture: np.ndarray, seed: int, count: int) -> np.ndarray:
    """Sparks afloat, the near ones big and out of focus."""
    for sx, sy, r, near in scattered(seed, count, 2, 8):
        picture = lighten(picture, (1.0, 0.62, 0.28), blur(disc(ALL, (sx, sy, r * 2.4), r * 2), 3) * 0.45)
        picture = lighten(picture, (1.0, 0.92, 0.70), blur(disc(ALL, (sx, sy, r)), 0.8 + 2.4 * near) * 0.8)
    return picture


# --- Inkpurr's: a garden by lantern light, so dark ink stands out ------------


def lantern_dusk() -> np.ndarray:
    """A pale lilac evening, lanterns far off and out of focus."""
    picture = sky((0.76, 0.64, 0.98), (0.92, 0.74, 0.94), (0.42, 0.26, 0.74), 21)
    for x, y, r in ((96, 372, 40), (650, 196, 46), (694, 470, 32), (118, 560, 26), (520, 74, 26)):
        picture = lay(picture, (1.0, 0.76, 0.52), blur(disc(ALL, (x, y, r * 1.7)), r) * 0.60)
        picture = lay(picture, (1.0, 0.90, 0.62), blur(disc(ALL, (x, y, r)), 6) * 0.85)
    return picture


def lilac_beams() -> np.ndarray:
    """Flat broad beams of lilac from behind it."""
    return rays(sky((0.70, 0.52, 0.98), (0.82, 0.62, 0.98), (0.40, 0.22, 0.76), 47), 384, 400, 9, (1.0, 0.90, 1.0), 0.50, 0.3)


def lanterns_lit() -> np.ndarray:
    """Every lantern on at once: warm light behind it, sparks in the dusk."""
    picture = sky((0.62, 0.36, 0.86), (0.80, 0.46, 0.82), (0.26, 0.12, 0.56), 73)
    picture = lighten(picture, (1.0, 0.78, 0.44), blur(disc(ALL, (400, 350, 230)), 80) * 0.85)
    for spot in ((600, 116, 34), (696, 320, 26), (420, 60, 20)):
        picture = star(picture, spot)
    return picture


# --- The bath: the water lies behind Sunbara and comes round in front --------

FAR_WATER = 478  # where the water meets the wall
WATERLINE = 652  # where Sunbara goes in, at the middle
SUNK = (384, WATERLINE, 232, 36)  # the ring it stands in: x, y, half width, half height


def water(shape: tuple[int, int]) -> np.ndarray:
    """Amber hot-spring water, deeper toward the viewer."""
    x, y = grid(shape)
    down = np.clip((y - FAR_WATER) / (SIZE - FAR_WATER), 0, 1)[..., None]
    color = np.array((1.0, 0.84, 0.44)) * (1 - down) + np.array((0.90, 0.50, 0.10)) * down
    # Glints lie flat, and wider the nearer they are.
    size = 7 + 26 * down[..., 0]
    wave = np.sin(np.maximum(y - FAR_WATER, 0) ** 0.86 * 0.55 + 1.6 * np.sin(x / (size * 5)) + clouds(31, 8, 20)[: shape[0], : shape[1]] * 2)
    return np.clip(color + 0.07 * np.clip(wave, 0, 1)[..., None] - 0.05 * np.clip(-wave, 0, 1)[..., None], 0, 1)


def yuzu(picture: np.ndarray, spot: Spot, turn: float) -> np.ndarray:
    """A fruit afloat: its lower third under water, in its own ripple."""
    cx, cy, r = spot
    x, y = grid(ALL)
    line = cy + r * 0.42
    around = np.hypot((x - cx) / (r * 1.32), (y - line) / (r * 0.36))
    picture = lay(picture, (0.62, 0.28, 0.05), np.clip(1.5 - around, 0, 1) * 0.45)
    # Above the near half of the ring its water makes round it.
    above = np.clip((line + r * 0.30 * np.sqrt(np.clip(1 - ((x - cx) / r) ** 2, 0, 1)) - y) / 1.5, 0, 1)
    body = disc(ALL, spot) * above
    picture = lay(picture, (0.50, 0.24, 0.03), body)
    skin = disc(ALL, (cx, cy, r - 3.5)) * above
    picture = lay(picture, (0.96, 0.50, 0.05), skin)
    picture = lay(picture, (1.0, 0.76, 0.18), skin * disc(ALL, (cx - r * 0.22, cy - r * 0.28, r * 0.78), r * 0.7))
    picture = lay(picture, (1, 0.98, 0.86), blur(disc(ALL, (cx - r * 0.38, cy - r * 0.44, r * 0.17), 2), 1.5) * 0.9)
    ring = np.clip(1 - np.abs(around - 1) * r * 0.16, 0, 1) * (y > cy)
    picture = lighten(picture, (1, 0.97, 0.80), ring * 0.85 * (1 - body))
    return leaf(picture, (cx + r * 0.42, cy - r * 1.02, r * 0.50), turn, (0.45, 0.72, 0.22))


def steam(picture: np.ndarray, puffs: tuple[tuple[float, float, float, float], ...]) -> np.ndarray:
    for sx, sy, r, gain in puffs:
        curl = np.clip(0.75 + 0.5 * clouds(int(sx), 9, 16), 0, 1.2)
        picture = lighten(picture, (1.0, 0.95, 0.84), blur(disc(ALL, (sx, sy, r)), r * 0.42) * curl * gain)
    return picture


def bathhouse() -> np.ndarray:
    """A hot spring at dusk: steam on the wall, the water's far side."""
    x, y = grid(ALL)
    picture = sky((0.96, 0.62, 0.16), (1.0, 0.80, 0.36), (0.74, 0.34, 0.06), 14)
    picture = lay(picture, water(ALL), np.clip((y - FAR_WATER - 3 * np.sin(x / 60)) / 2, 0, 1))
    picture = steam(picture, ((90, 400, 84, 0.62), (170, 270, 56, 0.40), (650, 390, 92, 0.62), (600, 240, 58, 0.40), (690, 170, 40, 0.25), (110, 150, 38, 0.22)))
    return yuzu(picture, (684, 530, 27), 25)


def bathwater(picture: np.ndarray) -> np.ndarray:
    """The near water, over everything below the line where Sunbara goes in."""
    x, y = grid(ALL)
    cx, cy, half, rise = SUNK
    bow = np.sqrt(np.clip(1 - ((x - cx) / half) ** 2, 0, 1))
    line = cy - rise * 0.35 + rise * bow + 2.5 * np.sin(x / 15)
    near = np.clip((y - line) / 1.5, 0, 1)
    # What is above it, upside down in it, faint and broken by the waves.
    rows = np.clip(2 * line - y + 5 * np.sin(y / 5), 0, SIZE - 1).astype(int)
    mirror = blur(np.take_along_axis(picture, np.repeat(rows[..., None], 3, 2), 0), 3)
    surface = lay(water(ALL), mirror, 0.30 * np.clip(1 - (y - line) / 120, 0, 1))
    picture = lay(picture, surface, near)
    # Its shadow where it goes in, then rings going out from it.
    dark = np.clip(1 - np.abs(y - line - 9) / 13, 0, 1) * near * (bow > 0.1)
    picture = lay(picture, (0.66, 0.30, 0.05), blur(dark, 2) * 0.55)
    around = np.hypot((x - cx) / half, (y - cy + rise * 0.35) / (rise * 1.15))
    for size, gain, width in ((1.0, 1.0, 5.0), (1.42, 0.62, 4.0), (1.95, 0.42, 3.5)):
        ring = np.clip(1 - np.abs(around - size) * rise / width, 0, 1) * near
        picture = lighten(picture, (1.0, 0.98, 0.84), blur(ring, 0.9) * gain)
    picture = yuzu(picture, (142, 640, 40), 20)
    return yuzu(picture, (612, 664, 46), -15)
