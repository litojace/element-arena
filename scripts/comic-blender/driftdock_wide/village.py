"""The village from afar: the boardwalk the cast stands on, four houses in a
row further off on a walkway of their own, and the way across to it. By day
and in the evening (`lit`: somebody is home)."""
import trailkit  # noqa: F401
import kit
from decking import plank, weathered
from driftdock import deck, homes
from kinds import PAVING, THING

from .views import PANEL

FRONT = 18.0          # how far away the houses' front walls are
WALK = (17.0, 18.1)   # their walkway: its two edges away
MOORED = (-215, 106, 377, 647, 1115, 1440, 1762, 2087, 2412)  # the bollards, across
HOUSES = (2450, 2815, 3180, 3545)
CROSSING = 2632       # where the way over to it leaves the boardwalk, at the far side
BLUE = ("#8fb2d6", "#b3cce2", "#7f86b4", "#6d7f9e", "#e8bd58")
CREAM = ("#f3e6cb", "#e0cda6", "#cf6a58", "#b5705a", "#5b8fc4")


def boards(name, x0, x1, y0, y1, away_from_us=True, wide=0.15):
    """A small deck of planks, laid away from us or across, on two beams and posts."""
    s = kit.Shape(name)
    a, b = (x0, x1) if away_from_us else (y0, y1)
    n = max(1, round((b - a) / wide))
    step = (b - a) / n
    for i in range(n):
        at = a + (i + 0.5) * step
        mid = (at, (y0 + y1) / 2, -0.022) if away_from_us else ((x0 + x1) / 2, at, -0.022)
        size = (step - 0.012, y1 - y0, 0.045) if away_from_us else (x1 - x0, step - 0.012, 0.045)
        s.use(plank(s.rnd.randrange(4))).box(mid, size, 0.006, (0, 0, s.rnd.uniform(-0.004, 0.004)))
    s.use(weathered(2))
    for e in (0.08, -0.08):
        if away_from_us:
            y = (y0 if e > 0 else y1) + e
            s.box(((x0 + x1) / 2, y, -0.08), (x1 - x0, 0.09, 0.07), 0.008)
        else:
            x = (x0 if e > 0 else x1) + e
            s.box((x, (y0 + y1) / 2, -0.08), (0.09, y1 - y0, 0.07), 0.008)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    p = kit.Shape(name + "-posts")
    spots = [(x0 + 0.12 + (x1 - x0 - 0.24) * i / k, y0 + 0.08) for k in (max(1, round((x1 - x0) / 1.5)),) for i in range(k + 1)] if away_from_us else [
        (x, y0 + 0.1 + (y1 - y0) * i / 4) for i in range(5) for x in (x0 + 0.08, x1 - 0.08)]
    for x, y in spots:
        p.use(weathered(p.rnd.choice((0, 2)))).tube([(x + p.rnd.uniform(-0.02, 0.02), y, -0.95), (x, y, -0.045)], [0.060, 0.054], 12)
    kit.stand(p.mesh(), (0, 0, 0), index=THING)


def houses(lit):
    row = (homes.bakery(lit), homes.neighbour(lit), homes.cottage("blue", BLUE, 0.22, -0.30, "#e8bd58", lit), homes.cottage("cream", CREAM, -0.24, 0.30, "#8fae78", lit))
    for mesh, u in zip(row, HOUSES):
        homes.place(mesh, u, FRONT)


def boats_aground():
    """Left on the roofs by the great wave."""
    homes.place(homes.boat_on_roof(), HOUSES[0], FRONT)
    homes.place(homes.boat_on_roof(homes.NEXT, 0.12, "#d9705c", False), HOUSES[1], FRONT)
    homes.place(homes.boat_on_roof(homes.NEXT, -0.10, "#e2b566", False), HOUSES[2], FRONT)


def build(lit=False, aground=True):
    deck.lay()
    deck.moorings((MOORED,), PANEL.away_at(671))
    x0, x1 = PANEL.spot(2262, WALK[0])[0], PANEL.spot(3900, WALK[0])[0]
    boards("houses-walk", x0, x1, *WALK)
    x = PANEL.spot(CROSSING, deck.FAR)[0]
    boards("crossing", x - 0.34, x + 0.34, deck.FAR + 0.03, WALK[0] - 0.01, away_from_us=False)
    houses(lit)
    if aground:
        boats_aground()
