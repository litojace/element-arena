"""The avenue's glass vault from outside, running across the picture, every
pane warm with the lamps under it."""
import math

import trailkit  # noqa: F401
import kit
from kinds import LAMP, THING
from kit import Shape, hue
from promenade.props import gilt

from .views import PANEL, level

NEAR, DEEP, RIB = 21.0, 5.0, 150        # how far its near eaves are, how far back its ridge, a rib's step
EAVES, RIDGE = 640, 428
COURSES = (0, 0.2, 0.42, 0.66, 1)
PANES = ("#ffcf80", "#f7bd70", "#ffd992", "#eeb06a")


def on(unit, t):
    """A point of it: across the picture at its eaves, up its curve (0 to 1)."""
    a = t * math.pi / 2
    y = NEAR + DEEP * (1 - math.cos(a))
    low, top = level(EAVES, NEAR), level(RIDGE, NEAR + DEEP)
    return (unit - 1800) * NEAR / PANEL.focal, y, low + (top - low) * math.sin(a)


def stand():
    g, s = Shape("roof-glass", 5), Shape("roof-ribs", 5)
    n = 30
    lit = (1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1)      # a lamp burns under these ribs
    for i in range(-4, n):
        for j, (a, b) in enumerate(zip(COURSES, COURSES[1:])):
            c, dim = PANES[g.rnd.randrange(4)] if lit[i % len(lit)] else "#a58498", (1.0, 0.85, 0.62, 0.42)[j] * (g.rnd.uniform(0.5, 0.62) if lit[i % len(lit)] else 0.12)
            g.use(hue(c, second="#ffe6b0", rough=0.3, glow=round(dim, 2), mottle=0.12, grain=3, bump=0.0, worn=0, vary=0))
            u0, u1 = i * RIB, (i + 1) * RIB
            g.sheet([[on(u0, a + (b - a) * k / 4), on(u1, a + (b - a) * k / 4)] for k in range(5)])
    s.use(gilt())
    lift = lambda p: (p[0], p[1] - 0.03, p[2] + 0.02)
    for i in range(-4, n + 1):
        s.tube([lift(on(i * RIB, k / 16)) for k in range(17)], 0.045, 8)
        x, y, z = on(i * RIB, 1)
        s.lathe([(0.05, 0.0), (0.03, 0.06), (0.075, 0.13), (0.075, 0.17), (0.02, 0.25)], 14, (x, y, z))
    for t in COURSES:
        s.tube([lift(on(-4 * RIB, t)), lift(on(n * RIB, t))], 0.055 if t in (0, 1) else 0.028, 8)
    kit.stand(g.mesh(), (0, 0, 0), index=LAMP)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
