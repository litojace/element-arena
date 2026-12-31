"""Cut marble for any land: round-headed openings, rails, columns, pots."""
import math


def arch(x, z, half, tall, n=12):
    """The outline of a round-headed opening."""
    return [(x - half, z), (x + half, z)] + [(x + half * math.cos(a), z + tall - half + half * math.sin(a)) for a in [math.pi * i / n for i in range(n + 1)]]


def balustrade(s, x0, x1, y, z, marble):
    """A low rail on turned posts; `marble(n)` gives its stone."""
    s.use(marble(0)).box(((x0 + x1) / 2, y, z + 0.30), (x1 - x0, 0.10, 0.05), 0.012)
    s.use(marble(1)).box(((x0 + x1) / 2, y, z + 0.03), (x1 - x0, 0.09, 0.05), 0.010)
    n = max(2, round((x1 - x0) / 0.115))
    for i in range(n):
        x = x0 + (i + 0.5) * (x1 - x0) / n
        s.use(marble(0)).lathe([(0.026, 0.05), (0.036, 0.11), (0.017, 0.18), (0.024, 0.25), (0.030, 0.285)], 10, (x, y, z))


def column(s, x, y, z, r, h, marble, flutes=14):
    """A fluted column on its base, a scrolled head on it, `h` tall in all."""
    s.use(marble(1)).box((x, y, z + 0.03), (2.7 * r, 2.7 * r, 0.06), 0.008)
    s.use(marble(0)).lathe([(1.25 * r, 0.06), (1.32 * r, 0.085), (1.05 * r, 0.12)], 24, (x, y, z), close=False)
    shaft = lambda u: r * (1 - 0.16 * u ** 1.6)
    n, top = flutes * 4, h - 0.16
    ring = lambda u: [(x + shaft(u) * (1 - 0.055 * (i % 4 == 2)) * math.cos(i * math.tau / n), y + shaft(u) * (1 - 0.055 * (i % 4 == 2)) * math.sin(i * math.tau / n), z + 0.11 + (top - 0.11) * u) for i in range(n + 1)]
    s.sheet([ring(u) for u in (0, 0.25, 0.5, 0.75, 1)])
    s.lathe([(0.86 * r, top - 0.01), (1.12 * r, top + 0.03), (1.2 * r, top + 0.06)], 24, (x, y, z), close=False)
    for sx in (-1, 1):
        s.use(marble(1)).tube([(x + sx * 1.08 * r, y - 1.2 * r, z + top + 0.055), (x + sx * 1.08 * r, y + 1.2 * r, z + top + 0.055)], 0.42 * r, 12)
    s.use(marble(0)).box((x, y, z + h - 0.035), (2.7 * r, 2.6 * r, 0.07), 0.010)


def pot(s, x, y, r, h, marble):
    """A round pot, its earth just under the rim."""
    s.use(marble(0)).lathe([(0.66 * r, 0.0), (0.70 * r, 0.03), (0.92 * r, h * 0.82), (1.08 * r, h * 0.84), (1.10 * r, h), (0.92 * r, h), (0.88 * r, h * 0.86), (0.01, h * 0.87)], 26, (x, y, 0))
