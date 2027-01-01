"""The Yard's gate as it is seen from the lake: shut, between two stone piers
under a tiled roof. The map's own (gardens/gate.py) has Inkpurr up on it; here
nobody has met the cat yet."""
import trailkit  # noqa: F401
from gardens.masonry import stone, swept_roof, trim, wood
from kit import Shape, hue

HALF, HIGH, PIER = 0.80, 2.15, 0.52  # half the opening, how high it is, a pier's width


def gate():
    s = Shape("garden-gate", 21)
    s.use(stone(1)).box((0, -0.15, 0.04), (2 * HALF + 2 * PIER + 0.5, 1.5, 0.16), 0.03)
    for side in (-1, 1):
        x = side * (HALF + PIER / 2)
        for j in range(6):
            tall = HIGH / 6
            s.use(stone(j % 2)).box((x, 0, (j + 0.5) * tall), (PIER - 0.012, 0.62, tall - 0.014), 0.024)
        s.use(stone(0)).box((x, 0, 0.12), (PIER + 0.14, 0.76, 0.22), 0.03)
    n = 8
    for i in range(n):
        s.use(wood(i % 2)).box(((i + 0.5) / n * 2 * HALF - HALF, -0.02 - 0.012 * (i % 2), HIGH / 2 + 0.04), (2 * HALF / n - 0.012, 0.09, HIGH - 0.06), 0.012)
    for z in (0.24, 0.55, 0.86):
        s.use(hue("#4a4378", rough=0.5, metal=0.5, worn=0.4)).box((0, -0.088, HIGH * z), (2 * HALF - 0.05, 0.026, 0.09), 0.008)
        for i in range(n):
            s.use(trim()).ball(((i + 0.5) / n * 2 * HALF - HALF, -0.108, HIGH * z), 0.026, (1, 0.7, 1), 2)
    for side in (-1, 1):
        s.use(trim()).lathe([(0.066, -0.012), (0.086, 0.0), (0.066, 0.012)], 18, (side * 0.13, -0.125, HIGH * 0.60), close=False)
    long = HALF + PIER
    s.use(wood(1)).box((0, 0, HIGH + 0.09), (2 * long + 0.30, 0.44, 0.19), 0.02)
    s.use(wood(0)).box((0, 0, HIGH + 0.25), (2 * long + 0.10, 0.60, 0.13), 0.016)
    swept_roof(s, (0, 0, HIGH + 0.31), long + 0.52, 0.78, (long + 0.02, 0.06), 0.66, lift=0.15, rib=0.115)
    return s.mesh()
