"""The yard's gate from outside, its doors open on the dark (gardens-gate).
Its measures are the picture's: paint/gardens-gate.ts GATE."""
import trailkit  # noqa: F401
import kit
from gardens import palette as P
from gardens.masonry import stone, swept_roof, trim, wood
from kinds import THING
from kit import Shape, hue
from nature import leafy, leaves

from .court import AWAY, FOOT, UNIT
from .outside import outside

X0, X1, PIER, BEAM = 1430, 2170, 104, 196  # the opening, a pier's width, the beam's row
LEAF = 0.86                                # how wide a door leaf is


def build(camera, look_only=False):
    outside((X0 - PIER + 10, X1 + PIER - 10))
    s = Shape("yard-gate", 9)
    to = lambda unit: (unit - 1800) * UNIT
    up = lambda row: (FOOT - row) * UNIT
    high, half = up(BEAM), PIER * UNIT / 2
    for side, x in ((-1, to(X0) - half), (1, to(X1) + half)):
        pier(s, x, half, high)
        ivy(s, x + 0.15 * side, AWAY - 0.40, high - 0.05, 0.55, 0.85)
        leaf(s, side, to(X0) if side < 0 else to(X1), high - 0.10)
    middle = (to(X0) + to(X1)) / 2
    long = to(X1) - to(X0) + 4 * half
    s.use(wood(1)).box((middle, AWAY, high + 0.09), (long + 0.34, 0.42, 0.18), 0.02)
    for x in (-0.86, 0.0, 0.86):
        s.use(wood(0)).box((middle + x * long / 2, AWAY, high + 0.24), (0.22, 0.50, 0.13), 0.014)
    s.use(wood(0)).box((middle, AWAY, high + 0.36), (long + 0.62, 0.34, 0.12), 0.016)
    swept_roof(s, (middle, AWAY, high + 0.42), long / 2 + 0.62, 0.72, (long / 2 + 0.15, 0.05), 0.60, lift=0.12, rib=0.10)
    # inside it is dark
    s.use(hue("#0d0a20", second="#171230", worn=0, vary=0)).box((middle, AWAY + 1.0, high / 2), (to(X1) - to(X0) + 0.4, 0.05, high + 0.2), 0.002)
    s.box((middle, AWAY + 0.55, 0.012), (to(X1) - to(X0), 0.9, 0.01), 0.002)
    for side in (-1, 1):
        paper(s, middle + side * (1 - 0.17) * (to(X1) - to(X0)) / 2, AWAY - 0.30, high - 0.10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    return camera


def ivy(s, x, y, z, wide, drop):
    """Down a pier from (x, y, z): longest in its middle."""
    leaf = leaves(P.HEDGE)
    for _ in range(9):
        u, v = s.rnd.uniform(-0.5, 0.5), s.rnd.random()
        leafy(s, (x + u * wide, y - 0.02, z - drop * v * (1 - abs(u))), 0.055 * (1.2 - 0.6 * v), leaf, (1.1, 0.5, 1.0), 16, (0.026, 0.040))


def pier(s, x, half, high):
    tall = high / 7
    for j in range(7):
        seam = x + (-0.08 if j % 2 else 0.10)
        for a, b in ((x - half, seam), (seam, x + half)):
            s.use(stone(s.rnd.randrange(2))).box(((a + b) / 2, AWAY + s.rnd.uniform(-0.008, 0.008), (j + 0.5) * tall), (b - a - 0.012, 0.64, tall - 0.012), 0.022)
    s.use(stone(0)).box((x, AWAY, 0.06), (2 * half + 0.17, 0.80, 0.20), 0.028)


def leaf(s, side, hinge, high):
    """A door swung in: boards, iron straps with their studs."""
    inward = -side
    turn = 0.95 * inward  # how far it stands open
    s.move((hinge, AWAY + 0.12, 0), (0, 0, turn))
    n = 6
    for i in range(n):
        s.use(wood(i % 2)).box((inward * LEAF * (i + 0.5) / n, 0.0, high / 2 + 0.03), (LEAF / n - 0.010, 0.07, high - 0.06), 0.010)
    for z in (0.22, 0.52, 0.82):
        s.use(hue("#4a4378", rough=0.5, metal=0.5, worn=0.4)).box((inward * LEAF * 0.46, -0.045, high * z), (LEAF * 0.92, 0.022, 0.075), 0.006)
        for i in range(n):
            s.use(trim()).ball((inward * LEAF * (i + 0.5) / n, -0.060, high * z), 0.020, (1, 0.7, 1), 2)
    s.move()


def paper(s, x, y, z):
    """A round paper lantern, out, on its cord."""
    s.use(hue("#8d86c0", second="#a79fd6", worn=0, vary=0))
    s.lathe([(0.20 * max(0.35, (1 - (2 * u - 1) ** 2) ** 0.5) * (1 - 0.03 * (j % 2)), -0.10 - 0.42 * u) for j, u in enumerate([i / 14 for i in range(15)])], 22, (x, y, z))
    s.use(hue("#2b2140"))
    for dz in (-0.095, -0.525):
        s.lathe([(0.085, dz - 0.018), (0.085, dz + 0.018)], 14, (x, y, z))
    s.tube([(x, y, z - 0.09), (x, y, z + 0.12)], 0.010, 5)
