"""The wood and the field round the court: pines by the hundred, in stands
with room between, stones under snow, a rail fence."""
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING

from game_view import UP

from . import bank, blocks, ground, pines, skins, snow
from . import palette as P
from .ground import on

# Shapes to choose from: (drawn px tall, px across, tiers).
GROWN = ((112, 62, 7), (98, 58, 6), (86, 50, 6), (74, 46, 5), (60, 38, 5))
# Trees with a place of their own on the bank: x, y, which shape, size.
BANK_PINES = ((-52, -34, 0, 1.0), (18, -40, 1, 0.95), (206, -38, 1, 0.9), (252, -30, 3, 0.95), (560, -42, 0, 0.95), (512, -34, 3, 0.9), (676, -40, 2, 1.0), (862, -38, 0, 1.0), (915, -42, 1, 1.0), (968, -34, 3, 1.0), (1046, -42, 2, 1.0), (1296, -40, 1, 1.0), (1350, -34, 2, 0.95), (1405, -42, 0, 0.95), (1566, -38, 1, 1.0), (1630, -34, 0, 1.0))
# Stones standing out of the cleared banks: how far down the court, how far out, how wide, on which side.
BANKED = (150, 30, 44, 0), (192, 44, 24, 0), (470, 32, 36, 0), (742, 28, 50, 0), (794, 42, 26, 0), (96, 38, 30, 1), (330, 29, 48, 1), (380, 42, 26, 1), (612, 34, 38, 1), (838, 30, 34, 1)


def _noise(x, y, wide, seed):
    return float(ground.noise(np.array([[x]], np.float32), np.array([[y]], np.float32), wide, seed, 2)[0, 0])


def _open(x, y):
    """Whether a tree may grow here: off the court, its near surroundings, the
    cabin's clearing."""
    cx, cy = bank.CABIN
    if abs(x - cx) < 100 and cy - 8 < y < 0:
        return False
    return y < ground.FOREST - 4 or x < -95 or x > 1695 or y > 985


def wood():
    r = np.random.default_rng(44)
    shapes = [pines.pine(60 + k, up, wide, tiers, 1.0, 9) for k, (up, wide, tiers) in enumerate(GROWN)]
    spots = list(BANK_PINES)
    # The belt at the peaks' feet: thick, its tops uneven.
    for row, (y, step, size) in enumerate(((-54, 50, 0.72), (-62, 36, 0.62), (-70, 27, 0.54), (-78, 21, 0.47))):
        x = -815.0 + 9 * row
        while x < 2415:
            if _noise(x, y, 210, 80) > 0.40 - 0.05 * row and _open(x, y):
                spots.append((x + float(r.uniform(-9, 9)), y + float(r.uniform(-4, 4)), int(r.integers(1, 5)), size * float(r.uniform(0.84, 1.12))))
            x += step * float(r.uniform(0.75, 1.3))
    # Both sides and the field toward us: stands with snow between.
    taken = []
    for _ in range(2600):
        x, y = float(r.uniform(-800, 2400)), float(r.uniform(-46, 1660))
        off = max(-x, x - 1600, (y - 900) * 1.5)
        if off < 88 or not _open(x, y):
            continue
        if _noise(x, y, 260, 81) < 0.60 - 0.22 * min(1, off / 620) or any(abs(x - a) < 42 and abs(y - b) < 24 for a, b in taken):
            continue
        taken.append((x, y))
        spots.append((x, y, int(r.integers(5)), float(r.uniform(0.82, 1.14))))
    for x, y, k, size in spots:
        kit.stand(shapes[k], on(x, y), size, float(r.uniform(0, 6.28)), THING)


def stones():
    """Slate under snow: along the front bank, and about the field."""
    r = np.random.default_rng(71)
    # In twos and threes below the front bank, a big one and its little ones.
    spots = []
    x = -700.0
    while x < 2350:
        wide = float(r.uniform(44, 74))
        spots.append((x, ground.FRONT + float(r.uniform(13, 18)), wide))
        for side in (-1, 1)[: int(r.integers(0, 3))]:
            spots.append((x + side * wide * 0.72, ground.FRONT + float(r.uniform(16, 24)), wide * float(r.uniform(0.35, 0.55))))
        x += float(r.uniform(170, 420))
    spots += [(float(r.uniform(-780, 2380)), float(r.uniform(960, 1500)), float(r.uniform(18, 46))) for _ in range(34)]
    spots += [(float(r.choice((-1, 1)) * r.uniform(868, 1400) + 800), float(r.uniform(40, 880)), float(r.uniform(18, 44))) for _ in range(22)]
    spots += [(1600 + out if side else -out, y, wide) for y, out, wide, side in BANKED]
    for k, (x, y, wide) in enumerate(spots):
        up, deep = wide * float(r.uniform(0.42, 0.62)), wide * 0.48
        low = float(ground.level(np.array([[x]], np.float32), np.array([[y]], np.float32))[0, 0])
        mesh = blocks.slate(f"stone-{k}", x - wide / 2, x + wide / 2, y - deep / 2, y + deep / 2, up, seed=200 + k)
        body = kit.stand(mesh, (0, 0, low / UP - 0.03), index=THING)
        for m in snow.cap(f"stone-{k}-snow", [body], 0.045, fine=0.014, level=0.55, from_up=low + up * 0.45, seed=k):
            kit.stand(m, (0, 0, 0), index=THING)


def fence():
    """Posts and two rails across the field below, snow on each."""
    y, step = 986, 74
    s, tops = kit.Shape("fence"), kit.Shape("fence-snow")
    for x0, x1 in ((-420, 300), (1180, 2020)):
        posts = [on(x, y) for x in range(x0, x1 + 1, step)]
        s.use(skins.skin(P.WOOD, P.WOOD_DARK, wood="z", worn=0.25))
        for a, b, c in posts:
            s.box((a, b, c + 0.17), (0.055, 0.055, 0.46), 0.010)
            tops.use(skins.snow()).ball((a, b, c + 0.405), 0.046, (1, 1, 0.75), 2, 0.1)
        s.use(skins.skin(P.WOOD, P.WOOD_DARK, wood="x", worn=0.25))
        for p, q in zip(posts, posts[1:]):
            for z in (0.15, 0.30):
                s.tube([(p[0], p[1] - 0.03, p[2] + z), (q[0], q[1] - 0.03, q[2] + z)], 0.020, 7)
                tops.tube([(p[0] + 0.05, p[1] - 0.03, p[2] + z + 0.020), ((p[0] + q[0]) / 2, p[1] - 0.03, (p[2] + q[2]) / 2 + z + 0.026), (q[0] - 0.05, q[1] - 0.03, q[2] + z + 0.020)], 0.016, 6)
    for shape in (s, tops):
        kit.stand(shape.mesh(), (0, 0, 0), index=THING)


def build():
    wood()
    stones()
    fence()
