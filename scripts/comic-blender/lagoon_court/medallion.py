"""The Lagoon Court's floor: a sea star laid in little stones, and rings of
paving round it as far as the wall."""
import math

import trailkit  # noqa: F401
import kit
from kinds import LITTLE, PAVING
from kit import hue
from shallows.stonework import ruin

from paved import ring

from .views import PANEL

MIDDLE = (0.0, 7.85)
WIDE, BORDER, LINE = 2.28, 1.98, 1.90   # radii: the whole, inside its teal border, inside the dark line
UNPENNED = 11.5  # from here on the joints are too fine for the pen
TILE = 0.076
ARMS, TIP, NECK = 5, 1.74, 0.54


def reach(angle):
    """How far the star goes that way: five round-ended arms, one away from us."""
    return NECK + (TIP - NECK) * abs(math.cos(ARMS / 2 * (angle - math.pi / 2))) ** 1.7


def tiles():
    flat = lambda c, second: hue(c, second=second, mottle=0.12, grain=20, bump=0.2, worn=0.3, vary=0)
    teal, deep, cream, dark, orange, lit = flat("#3f9c92", "#57b3a6"), flat("#2f7f80", "#3f9c92"), flat("#efe0c4", "#dccaa8"), flat("#4a4552", "#5c5664"), flat("#df7d4c", "#cf6b41"), flat("#f2a868", "#e8955a")

    def of(x, y):
        dx, dy = x - MIDDLE[0], y - MIDDLE[1]
        r, a = math.hypot(dx, dy), math.atan2(dy, dx)
        if r > BORDER:
            return deep if WIDE - r < TILE or r - BORDER < TILE else teal
        if r > LINE:
            return dark
        over = r - reach(a)
        if abs(over) < TILE * 0.55:
            return dark
        if over > 0:
            return cream
        off = abs(((a - math.pi / 2) * ARMS / math.tau + 0.5) % 1 - 0.5) * math.tau / ARMS * r  # from the arm's middle
        return cream if r < 0.13 else lit if off < 0.055 else orange
    return of


def star():
    s, of = kit.Shape("medallion"), tiles()
    s.use(hue("#8b7d74", worn=0, vary=0)).lathe([(0.0, -0.012), (WIDE + 0.01, -0.012)], 96, (*MIDDLE, 0), close=False)
    for j in range(round(WIDE / TILE)):
        r0 = j * TILE
        ring(s, MIDDLE, r0, r0 + TILE, max(5, round(math.tau * (r0 + TILE / 2) / (TILE * 1.08))), of, gap=0.010, uneven=0.0015, start=j * 0.37, deep=0.02, edge=0.004)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)  # (no pen on them: their joints are colour)


def seen_by_the_panel(y):
    return y * 0.70 + 1.2


def rings(back, near=3.3, sides=seen_by_the_panel, unpenned=UNPENNED):
    """Paving out to the wall; only where the picture can see it (`sides(y)`:
    how far to each side)."""
    stones = (ruin(0), ruin(1))
    for name, y0, y1, index in (("near", near, unpenned, PAVING), ("far", unpenned, back, LITTLE)):
        s = kit.Shape(f"court-rings-{name}")
        lay_rings(s, stones, lambda x, y: y0 <= y < y1 and abs(x) < sides(y))
        kit.stand(s.mesh(), (0, 0, 0), index=index)


def lay_rings(s, stones, seen):
    r, j = WIDE, 0
    while r < 21.5:
        deep = 0.46 + 0.028 * (r - WIDE)
        ring(s, MIDDLE, r, r + deep, round(math.tau * (r + deep / 2) / 0.82), lambda x, y: s.rnd.choice(stones), seen, gap=0.024, uneven=0.006, start=j * 0.13)
        r, j = r + deep, j + 1


def lay(back):
    star()
    rings(back)
