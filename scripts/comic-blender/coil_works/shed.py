"""The works' shed: ribbed steel, high windows with the storm in them, its
posts, pipes and crane beam, and a floor of worn plates."""
import trailkit  # noqa: F401
import kit
from coil_town.decking import GAP, LONG_GAP, SEAM, SUNK
from coilworks import palette as P
from kinds import PAVING, THING
from kit import Shape, hue

from .views import PANEL, WALL

UNIT = WALL / PANEL.focal                                   # one of the picture's units on the wall
at = lambda unit: (unit - 1800) * UNIT
up = lambda row: PANEL.eye + (PANEL.horizon - row) * UNIT


def plates():
    s = Shape("shed-floor", 1)
    s.use(P.plain(SEAM)).box((0, 14, -SUNK - 0.03), (40, 24, 0.06), 0.0)       # what the joints show
    y, j = 5.6, 0
    while y < WALL + 0.3:
        deep = 1.25
        for i in range(-9, 10):
            x = (i + (0.5 if j % 2 else 0)) * 1.55
            if abs(x) > y * 0.62 + 2.4:
                continue
            s.use(hue(("#757d98", "#6c7490", "#7e86a2")[s.rnd.randrange(3)], second="#949cb6", rough=0.32, metal=0.25, mottle=0.22, grain=9, bump=0.2, worn=0.5, vary=0))
            s.box((x, y + deep / 2, -0.03 + s.rnd.uniform(-0.001, 0.001)), (1.55 - GAP, deep - LONG_GAP, 0.06), 0.004)
            s.use(P.steel(1))
            for u in (-1, 1):
                for v in (-1, 1):
                    s.ball((x + u * 0.70, y + deep / 2 + v * (deep / 2 - 0.08), 0.0), 0.022, (1, 1, 0.4), 1)
        y, j = y + deep, j + 1
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def ribs(s):
    n = 100
    wide = 3800 * UNIT / n
    for i in range(n):
        s.use(hue(("#575c78", "#5f6482", "#50556f")[i % 3], second="#747a98", rough=0.5, metal=0.2, mottle=0.24, worn=0.35, vary=0))
        s.box(((i + 0.5 - n / 2) * wide, WALL + (0.0 if i % 2 else 0.05), up(558) / 2 + up(-10) / 2), (wide - 0.006, 0.09, up(-10) - up(558)), 0.014)


def pane(west):
    """Old glass with the storm's light behind it."""
    return hue("#34549e" if west else "#8a672c", second="#6f8fdc" if west else "#d09f4a", rough=0.3, glow=0.16, mottle=0.35, grain=3, worn=0, vary=0)


def windows(s):
    for k in range(9):
        mid = at(60 + k * 400 + 140)
        west = 60 + k * 400 < 1800
        z, tall, wide = (up(64) + up(212)) / 2, 148 * UNIT, 296 * UNIT
        s.use(pane(west)).box((mid, WALL - 0.075, z), (wide - 0.10, 0.03, tall - 0.10), 0.006)
        s.use(P.steel(2))
        for u in (-1, 1):
            s.box((mid + u * wide / 2, WALL - 0.10, z), (0.075, 0.10, tall + 0.075), 0.014)
            s.box((mid, WALL - 0.10, z + u * tall / 2), (wide + 0.075, 0.10, 0.075), 0.014)
            s.box((mid + u * wide / 6, WALL - 0.095, z), (0.050, 0.07, tall), 0.010)
        s.box((mid, WALL - 0.095, z), (wide, 0.05, 0.034), 0.008)


def posts(s):
    for k in range(5):
        x = at(30 + k * 885)
        s.use(P.steel(0)).box((x, WALL - 0.16, up(279)), (0.32, 0.06, up(0) - up(558)), 0.014)
        for u in (-1, 1):
            s.box((x + u * 0.145, WALL - 0.20, up(279)), (0.045, 0.16, up(0) - up(558)), 0.012)
        s.use(P.steel(2)).box((x, WALL - 0.20, 0.05), (0.50, 0.30, 0.10), 0.016)
        P.hazard(s, x - 0.115, x + 0.115, WALL - 0.205, up(496), 34 * UNIT, 0.115)
        s.use(P.porcelain())
        for i in range(4):
            s.lathe([(0.03, 0), (0.105, 0.022), (0.105, 0.052), (0.03, 0.078)], 18, (x, WALL - 0.30, up(318 - i * 17)))


def pipes(s):
    for row, r, stuff in ((340, 0.062, P.copper()), (368, 0.038, P.steel(1)), (392, 0.038, hue(P.ROOFS["patina"][0], second="#8fd0bc", rough=0.4, worn=0.4, vary=0))):
        s.use(stuff).tube([(at(-60), WALL - 0.30, up(row)), (at(3660), WALL - 0.30, up(row))], r, 12)
        for unit in range(200, 3600, 420):
            s.ball((at(unit), WALL - 0.30, up(row)), r * 1.45, (0.55, 1, 1), 3)
    s.use(P.iron())
    for unit in range(250, 3600, 443):
        s.box((at(unit), WALL - 0.27, up(366)), (0.055, 0.20, 74 * UNIT), 0.010)


def crane(s):
    """The yellow beam under the roof, and the hook that rides on it."""
    y = WALL - 0.9
    k = y / PANEL.focal
    z = PANEL.eye + (PANEL.horizon - 35) * k
    wide = 3760 * k
    s.use(P.plain("#e2ae3a", second="#f4cb66", worn=0.5, mottle=0.2)).box((0, y, z), (wide, 0.06, 34 * k), 0.010)
    for u in (-1, 1):
        s.box((0, y - 0.03, z + u * 17 * k), (wide, 0.20, 0.035), 0.008)
    s.use(P.iron())
    for i in range(24):
        s.ball(((i + 0.5 - 12) * wide / 24, y - 0.04, z), 0.022, (1, 0.6, 1), 1)


def stand():
    plates()
    s = Shape("shed", 2)
    for part in (ribs, windows, posts, pipes, crane):
        part(s)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
