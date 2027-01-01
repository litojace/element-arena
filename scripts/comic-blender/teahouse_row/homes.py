"""The row's five houses: dark posts, plaster and paper screens under swept
roofs, two of them with an upper floor. Built at the map kit's size, stood
`LARGE` times as large."""
from dataclasses import dataclass

import trailkit  # noqa: F401
import kit
from gardens.masonry import swept_roof, wood
from gardens.props import eave_lamps, plaster, screen, steps
from kinds import THING
from kit import Shape, hue

from . import lamps
from .views import KERB, UNIT, across

LARGE = 1.75
U = UNIT / LARGE   # one of the picture's units at the kit's size
DEEP = 0.50


@dataclass(frozen=True)
class House:
    """`x0` to `x1` across, its ground floor and its roof as tall as today's;
    a letter a bay: s a screen, d the door, l a lattice; `upper` the share of
    its width the floor above spans, and how tall it is."""
    x0: int
    x1: int
    tall: int
    bays: str
    roof: int
    cloth: str
    upper: tuple = ()

    @property
    def wide(self):
        return (self.x1 - self.x0) * U

    @property
    def middle(self):
        return across((self.x0 + self.x1) / 2)

    def bay(self, i):
        """A bay's middle and its width, from the house's middle."""
        w = self.wide / len(self.bays)
        return (i + 0.5) * w - self.wide / 2, w


HOUSES = (House(90, 560, 218, "sdl", 128, "#7a63d6"),
          House(700, 1290, 226, "lsds", 120, "#8c2d5c", (0.14, 0.82, 112)),
          House(1700, 2180, 214, "sds", 140, "#3c58b4"),
          House(2330, 2960, 230, "slds", 116, "#c4573f", (0.30, 0.94, 104)),
          House(3110, 3640, 216, "lds", 132, "#5c8a5c"))
FRONT = KERB + 0.10


def lattice(s, x, y, z, wide, tall):
    s.use(hue("#241a30", worn=0, vary=0)).box((x, y + 0.004, z), (wide, 0.012, tall), 0.001)
    n = round(wide / 0.026)
    for i in range(n):
        s.use(wood(i % 2)).box((x + ((i + 0.5) / n - 0.5) * wide, y - 0.012, z), (0.013, 0.02, tall), 0.002)
    for v in (-0.5, 0, 0.5):
        s.use(wood(0)).box((x, y - 0.018, z + v * tall), (wide + 0.012, 0.022, 0.016), 0.002)


def cloths(s, x, y, top, wide, drop, colour):
    """Three short cloths over the door, a little out of step."""
    s.use(hue(colour, second=colour, mottle=0.12, worn=0.1, vary=0.02))
    for k in range(3):
        s.box((x + (k - 1) * wide / 3, y - 0.030 - 0.006 * (k % 2), top - drop / 2 - 0.006 * (k == 1)), (wide / 3 - 0.006, 0.008, drop), 0.003, (0, 0.012 * (k - 1), 0))


def dark_room(s, x, front, z, wide, tall):
    """Behind a doorway with no door: boards, a dim wall, a paper window."""
    deep = DEEP - 0.08
    dark = hue("#33294a", second="#3f3359", mottle=0.2, worn=0, vary=0)
    s.use(dark).box((x, front + deep, z + tall / 2), (wide, 0.02, tall), 0.001)
    for side in (-1, 1):
        s.box((x + side * wide / 2, front + deep / 2, z + tall / 2), (0.02, deep, tall), 0.001)
    s.use(hue("#6d6296", second="#7b70a6", worn=0, vary=0)).box((x, front + deep - 0.014, z + tall * 0.60), (wide * 0.44, 0.01, tall * 0.26), 0.001)
    for i in range(5):
        s.use(wood(i % 2)).box((x + ((i + 0.5) / 5 - 0.5) * wide, front + deep / 2, z + 0.006), (wide / 5 - 0.004, deep, 0.014), 0.002)


def walls(s, h, z, tall, gap):
    """The ground floor's plaster, round the bay `gap` if that has no door."""
    s.use(plaster())
    if gap is None:
        return s.box((0, 0, z + tall / 2), (h.wide - 0.03, DEEP - 0.03, tall), 0.004)
    x, w = h.bay(gap)
    for a, b in ((-h.wide / 2 + 0.015, x - w / 2 + 0.02), (x + w / 2 - 0.02, h.wide / 2 - 0.015)):
        s.box(((a + b) / 2, 0, z + tall / 2), (b - a, DEEP - 0.03, tall), 0.004)
    return s.box((x, 0, z + tall * 0.90), (w, DEEP - 0.03, tall * 0.2), 0.004)


def ground_floor(s, h, i, lit, gap):
    z, tall, f = 0.03, h.tall * U, -DEEP / 2
    foot, head = z + tall * 0.24, z + tall * 0.80
    walls(s, h, z, tall, gap)
    s.use(wood(0)).box((0, 0, z + tall - 0.02), (h.wide + 0.03, DEEP + 0.03, 0.045), 0.006)
    if gap is None:
        s.box((0, 0, z + 0.03), (h.wide + 0.02, DEEP + 0.02, 0.06), 0.006)
    for j in range(len(h.bays) + 1):
        s.use(wood(0)).box((-h.wide / 2 + j * h.wide / len(h.bays), f, z + tall / 2), (0.042, 0.046, tall), 0.006)
    for j, kind in enumerate(h.bays):
        x, w = h.bay(j)
        w -= 0.055
        if j == gap:
            dark_room(s, x, f, z, w + 0.02, head - z)
        elif kind == "d":
            screen(s, x, f + 0.004, (z + 0.03 + head) / 2, w, head - z - 0.03, lit("d", i, j), 3)
        else:
            for k in range(3):
                s.use(wood(k % 2)).box((x, f - 0.004 - 0.003 * (k % 2), z + 0.05 + (k + 0.5) * (foot - z - 0.05) / 3), (w, 0.03, (foot - z - 0.05) / 3 - 0.004), 0.003)
            if kind == "s":
                screen(s, x, f + 0.004, (foot + head) / 2 + 0.004, w, head - foot, lit("s", i, j), 4)
            else:
                lattice(s, x, f, (foot + head) / 2 + 0.004, w, head - foot)
        if kind == "d":
            cloths(s, x, f, head + 0.02, w + 0.03, tall * 0.26, h.cloth)
    return z + tall


def upper_floor(s, h, i, lit, top):
    a, b, tall = h.upper
    mid, wide, tall = ((a + b) / 2 - 0.5) * h.wide, (b - a) * h.wide, tall * U
    deep, z = DEEP * 0.66, top + h.roof * U * 0.80
    s.use(plaster()).box((mid, 0, z + tall / 2 - 0.05), (wide, deep, tall + 0.1), 0.004)
    n = max(2, round(wide / U / 130))
    for j in range(n):
        x = mid + ((j + 0.5) / n - 0.5) * wide
        screen(s, x, -deep / 2 + 0.004, z + tall * 0.48, wide / n * 0.72, tall * 0.58, lit("u", i, j), 4)
    for j in range(n + 1):
        s.use(wood(0)).box((mid + (j / n - 0.5) * wide, -deep / 2, z + tall / 2), (0.034, 0.036, tall), 0.005)
    swept_roof(s, (mid, 0, z + tall), wide / 2 + 0.10, deep / 2 + 0.12, (wide / 2 - 0.08, 0.02), h.roof * U * 0.80)
    return mid, wide / 2, deep / 2


def house(h, i, lit, gap=None):
    s = Shape(f"row-house-{i}", 30 + i)
    steps(s, h.wide, DEEP)
    top = ground_floor(s, h, i, lit, gap)
    if h.upper:
        _, half, deep = upper_floor(s, h, i, lit, top)
        swept_roof(s, (0, 0, top), h.wide / 2 + 0.075, DEEP / 2 + 0.12, (half + 0.10, deep + 0.02), h.roof * U * 0.84, ridge=False)
    else:
        swept_roof(s, (0, 0, top), h.wide / 2 + 0.075, DEEP / 2 + 0.12, (h.wide / 2 - 0.10, 0.02), h.roof * U)
    door, w = h.bay(h.bays.index("d"))
    eave_lamps(s, (door - w * 0.62, door + w * 0.62), -DEEP / 2 - 0.07, top - 0.012, lit("p", i, 0))
    return s.mesh()


def row(lit, gap=None):
    """`lit(kind, house, bay)`: whether that pane or lantern burns; `gap` a
    (house, bay) whose door is gone."""
    for i, h in enumerate(HOUSES):
        mesh = house(h, i, lit, gap[1] if gap and gap[0] == i else None)
        kit.stand(mesh, (h.middle, FRONT + DEEP / 2 * LARGE, 0.03), LARGE, 0, THING)
        for kind, j in [(k, j) for j, k in enumerate(h.bays) if k in "sd"]:
            if lit(kind, i, j):
                x, w = h.bay(j)
                lamps.burn((h.middle + x * LARGE, FRONT - 0.42, 0.36), 17, size=0.16)
        if h.upper and lit("u", i, 0):
            lamps.burn((h.middle, FRONT - 0.35, (h.tall + h.roof + 60) * UNIT), 9, size=0.3)
        if lit("p", i, 0):
            x, w = h.bay(h.bays.index("d"))
            for side in (-0.62, 0.62):
                lamps.burn((h.middle + (x + side * w) * LARGE, FRONT - 0.42, h.tall * UNIT - 0.10), 4, size=0.05)
