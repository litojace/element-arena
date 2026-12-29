"""
What is before the champions of the three sets (champions.py): things drawn as
forms of their own, lit and shaded as the champions are.
"""
import numpy as np

from brush import SIZE, Color, blur, disc, filled, grid, lay
from coat import strands
from faces import curve, stroke
from form import moved, round_form
from scenes import ALL, leaf

BARK_INK, BARK, BARK_SHADE = (0.22, 0.13, 0.08), (0.56, 0.38, 0.22), (0.46, 0.34, 0.40)
MOSS, MOSS_SHADE = (0.56, 0.78, 0.30), (0.34, 0.56, 0.40)
FUR, FUR_SHADE, FUR_INK = (0.78, 0.66, 0.48), (0.46, 0.42, 0.34), (0.27, 0.21, 0.12)
CLAW, CLAW_SHADE = (1.0, 0.95, 0.82), (0.72, 0.60, 0.52)



def solid(picture: np.ndarray, shape: np.ndarray, color, shade: Color, ink: Color, line: float = 4, fall: float = 12) -> np.ndarray:
    """A thing laid on the picture: its shadow below it, its outline, its lit form."""
    picture = lay(picture, picture * 0.45, blur(moved(shape, 3, fall), fall * 0.6) * 0.6)
    edge = np.clip(blur(shape, line * 0.5) * 6, 0, 1) if line else shape
    picture = lay(picture, ink, np.maximum(edge, shape))
    art = np.broadcast_to(np.array(color, np.float32), picture.shape).copy()
    return lay(picture, round_form(art, shape, shade), shape)


# --- A sloth's branch ------------------------------------------------------

BRANCH_Y = 92  # its middle line, in the middle of the picture


def branch_line(x: np.ndarray) -> np.ndarray:
    """Its middle line: a shallow sag."""
    return BRANCH_Y + 22 * np.sin((x - 60) / 250) - 10 * ((x - SIZE / 2) / 300) ** 2


def bark() -> tuple[np.ndarray, np.ndarray]:
    """The branch: its shape, and its grain running along it."""
    x, y = grid(ALL)
    thick = 27 + 4 * np.sin(x / 41) + 3 * np.sin(x / 17 + 1)
    shape = np.clip(thick - np.abs(y - branch_line(x)) + 0.5, 0, 1)
    along = np.ones(ALL, np.float32), np.gradient(branch_line(x), axis=1).astype(np.float32)
    grain = strands(along, 5, 90, 1.5)
    color = np.array(BARK) * (1 + 0.42 * np.clip(grain, -1, 0.7))[..., None]
    for kx, r in ((214, 11), (566, 10)):  # knots
        ky = float(branch_line(np.array(float(kx)))) + 7
        ring = np.hypot((x - kx) / 1.5, y - ky)
        color = lay(color, BARK_INK, np.clip(1 - np.abs(ring - r) / 2, 0, 1) * 0.7)
        color = lay(color, BARK_INK, np.clip(r * 0.5 - ring, 0, 1) * 0.7)
    return shape, color


def moss_on(picture: np.ndarray, x0: float, x1: float, seed: int) -> np.ndarray:
    """A cushion of moss over the branch's top, hanging down a little in front."""
    rng = np.random.default_rng(seed)
    shape = np.zeros(ALL, np.float32)
    for cx in np.linspace(x0, x1, int((x1 - x0) / 17) + 2):
        at = float(branch_line(np.array(cx)))
        shape = np.maximum(shape, disc(ALL, (cx, at - 21 + rng.uniform(-3, 5), rng.uniform(13, 20)), 1))
    tufts = strands((np.zeros(ALL, np.float32), np.ones(ALL, np.float32)), seed, 16, 1.4)
    color = np.array(MOSS) * (1 + 0.24 * tufts)[..., None]
    return solid(picture, shape, color.clip(0, 1), MOSS_SHADE, (0.16, 0.28, 0.12), 3, 7)


def vine(picture: np.ndarray, x: float, long: float, seed: int) -> np.ndarray:
    """A vine hanging plumb from the branch, its leaves in pairs, smaller lower down."""
    top = float(branch_line(np.array(x))) + 14
    sway = 7 * (1 if seed % 2 else -1)
    line = curve((x, top), (x + sway, top + long * 0.5), (x, top + long))
    picture = lay(picture, (0.22, 0.42, 0.16), stroke(ALL, line, 4))
    for k, (lx, ly) in enumerate(line[5::6]):
        size = 21 - 1.5 * k
        for side in (-1, 1):
            green = (0.50, 0.76, 0.28) if side < 0 else (0.40, 0.66, 0.24)
            picture = leaf(picture, (lx + side * size * 0.85, ly + size * 0.45, size), 35 if side > 0 else 145, green, 0.46)
    return picture


def claw(x: float, top: float, long: float, lean: float, wide: float) -> np.ndarray:
    """One long hooked claw, over the top of the branch and curling in under it."""
    middle = curve((x, top), (x + lean * 1.5, top + long * 0.55), (x + lean * 0.35, top + long))
    t = np.linspace(0, 1, len(middle))[:, None]
    half = wide * (1 - 0.72 * t**1.6) * np.array([[1.0, 0.0]])
    tip = disc(ALL, (*middle[-1], wide * 0.30), 1)
    return np.maximum(filled(ALL, np.concatenate([middle - half, (middle + half)[::-1]])), tip)


def grip(picture: np.ndarray, x: float, wide: float, turn: float, up: float) -> np.ndarray:
    """A paw over the branch, turned a little: a furry back of the hand, three
    long pale claws in front. `up`: how far back on the branch it holds."""
    top = float(branch_line(np.array(x))) - 22 - up
    gx, gy = grid(ALL)
    a = np.radians(turn)
    over, down = (gx - x) * np.cos(a) + (gy - top) * np.sin(a), (gy - top) * np.cos(a) - (gx - x) * np.sin(a)
    back = np.clip((1 - np.hypot(over / wide, down / (wide * 0.72))) * wide * 0.7, 0, 1).astype(np.float32)
    for k in (-1, 0, 1):
        root = x + k * wide * 0.56 * np.cos(a), top + k * wide * 0.56 * np.sin(a)
        shape = claw(root[0], root[1] + wide * 0.25, wide * (1.75 - 0.12 * abs(k)), -turn * 0.7, wide * 0.19)
        picture = solid(picture, shape, CLAW, CLAW_SHADE, FUR_INK, 3, 5)
    hair = strands((np.full(ALL, -np.sin(a), np.float32), np.full(ALL, np.cos(a), np.float32)), int(x), 16, 1.0)
    color = np.array(FUR) * (1 + 0.16 * hair)[..., None]
    return solid(picture, back, color.clip(0, 1), FUR_SHADE, FUR_INK, 4, 5)


def flower(picture: np.ndarray, spot: tuple[float, float, float], turn: float, color: Color) -> np.ndarray:
    """Five round petals and a yellow middle, as those Mossloth wears."""
    x, y, r = spot
    ways = np.radians(turn + np.arange(5) * 72)
    petals = np.maximum.reduce([disc(ALL, (x + np.cos(w) * r * 0.58, y + np.sin(w) * r * 0.58, r * 0.46), 1.2) for w in ways])
    picture = solid(picture, petals, color, (0.80, 0.56, 0.72), (0.34, 0.20, 0.20), 2.5, 5)
    return lay(picture, (1.0, 0.86, 0.36), disc(ALL, (x, y, r * 0.30), 1.5))


PINK, WHITE = (1.0, 0.60, 0.76), (1.0, 0.98, 0.94)


def hung_on_branch(picture: np.ndarray) -> np.ndarray:
    """The branch a sloth hangs from by all four paws, in flower, its vines hanging."""
    for x, long, seed in ((96, 250, 1), (146, 130, 4), (628, 150, 3), (680, 270, 2)):
        picture = vine(picture, x, long, seed)
    shape, color = bark()
    # Its feet hold from behind, smaller; its hands reach round in front.
    picture = solid(picture, shape, color.clip(0, 1), BARK_SHADE, BARK_INK, 5, 16)
    for x, wide, turn, up in ((338, 25, 8, 9), (452, 27, -14, 4), (232, 38, -20, 0), (556, 35, 12, 2)):
        picture = grip(picture, x, wide, turn, up)
    for x0, x1, seed in ((96, 160, 8), (626, 684, 9)):
        picture = moss_on(picture, x0, x1, seed)
    for spot, turn, color in (((150, 96, 24), 10, PINK), ((640, 104, 27), 40, PINK), ((604, 84, 17), 0, WHITE), ((112, 250, 16), 20, WHITE), ((668, 290, 18), 55, PINK)):
        picture = flower(picture, spot, turn, color)
    return picture
