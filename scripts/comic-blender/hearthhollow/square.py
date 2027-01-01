"""The square: the first hearth's house with its door open, the soup kitchen
across from it, between them the Wax Steps up to the Sky Terrace. Places are
the painter's own (scenery/paint/hearthhollow.ts)."""
import trailkit  # noqa: F401
import kit
import numpy as np
import snow_peaks
from hearth_town import basalt, festival, flags, hearth, houses, spill, wax
from hearth_town.houses import House
from kinds import THING
from kit import Shape
from lantern_yard.lamps import glow
from peaks.props import chestnut_tree, woodpile

from .views import PANEL

STREET = 652
WOOD = "#8a5a3c"
FIRST = House(1090, STREET, 446, "rust", "#5f7f6c", True, 21, open=True)
KITCHEN = House(2590, STREET, 470, "honey", WOOD, False, 24)
ROW = (House(40, STREET - 4, 380, "rust", WOOD, True, 25), House(560, STREET - 6, 430, "slate", "#a8463c", False, 23),
       House(3130, STREET - 4, 420, "plum", "#5c6488", True, 26), House(3570, STREET - 6, 370, "rust", WOOD, False, 27), FIRST, KITCHEN)
# Up the slope behind: how far off each shelf's front is, how high it stands.
LOW, MIDDLE, HIGH = (14.4, 0.76), (18.4, 1.42), (22.4, 2.24)
BEHIND = (House(1580, 0, 158, "plum", WOOD, True, 12), House(2135, 0, 166, "rust", WOOD, False, 15))
BEHIND_AWAY = LOW[0] + 1.0
TERRACE_AWAY, TERRACE_FOOT = 30.0, 2.4
POLES = ((1432, 668, 452), (2262, 668, 452))
SAG, HUNG, TIE = 74, 6, 30
WOODPILE = (836, 690, 176)
CANDLES = ((2330, 700, 118, 146), (3370, 760, 230, 147), (236, 764, 250, 148))


def across(unit, away):
    return PANEL.spot(unit, away)[0]


def high_at(row, away):
    return PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal


def slope():
    """The mount's side, its shelves, the steps between them, the Terrace."""
    snow_peaks.stand(PANEL, ((1835, 250, 1500), (300, 40, 700), (3300, 46, 760)), 520, 44.0, 141, "#6a5670", "#94798a", line=3.0)
    away, high = LOW
    steps = across(1950, away)
    basalt.bench("low", across(1170, away), across(2470, away), away, high, 3.0, 0.105, 3, 0.7, (steps - 0.42, steps + 0.42))
    basalt.bench("middle", across(1350, MIDDLE[0]), across(2310, MIDDLE[0]), MIDDLE[0], MIDDLE[1], 2.4, 0.105, 5, 0.9)
    basalt.bench("high", across(1460, HIGH[0]), across(2210, HIGH[0]), HIGH[0], HIGH[1], 2.4, 0.11, 7, 0.9)
    s = Shape("wax-steps", 4)
    basalt.flight(s, steps, away + 0.75, 0.0, high, 0.33, 9)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    spill.over(spill.Ledge(across(1800, MIDDLE[0]), MIDDLE[0] - 0.14, MIDDLE[1] + 0.05 - high, 0.52), high - 0.02, 1)
    spill.over(spill.Ledge(across(1905, HIGH[0]), HIGH[0] - 0.14, HIGH[1] + 0.05 - MIDDLE[1], 0.48), MIDDLE[1] - 0.02, 2, flip=True)
    wide = 380 * TERRACE_AWAY / PANEL.focal
    basalt.lantern_terrace(across(1835, TERRACE_AWAY), TERRACE_AWAY, TERRACE_FOOT - 0.6, wide, high_at(178, TERRACE_AWAY))


def on_the_shelf(lit):
    away, high = LOW[0] + 0.5, LOW[1]
    for i, (unit, tall) in enumerate(((1384, 150), (2352, 168))):
        k = tall * (away + 0.4) / PANEL.focal / 1.42
        kit.stand(chestnut_tree(7 + i), (across(unit, away + 0.4), away + 0.4, high * 0.80), k, 0.8 * i, THING)
    for unit, tall, seed in ((1694, 124, 141), (2075, 92, 142)):
        s = tall * away / PANEL.focal
        o = Shape("shelf-candles", seed)
        side = 1 if seed % 2 else -1
        for dx, r, h in ((0, 0.055, s), (side * 0.12, 0.045, s * 0.62)):
            wax.stub(o, (dx, 0, 0), r, h)
        kit.stand(o.mesh(), (across(unit, away), away, high), index=THING)
    for h in BEHIND:
        spot, k = houses.stand(h, PANEL, lit, BEHIND_AWAY, high)
        if lit:
            window_light(h, spot, k)


def window_light(h, spot, k):
    x, y, z = spot
    for u, up, r in h.windows:
        glow((x + u * k, y - 0.30 * k, z + up * k), 6.0 * (r / 0.14 * k) ** 2, "#ffb052", r * k)


def poles(lanterns):
    """`lanterns`: None, "cold" or "lit"."""
    away = PANEL.away_at(POLES[0][1])
    k = away / PANEL.focal
    spots = [(across(u, away), away, tall * k) for u, _, tall in POLES]
    for spot in spots:
        festival.pole(*spot)
    a, b = festival.arm(*spots[0], 1), festival.arm(*spots[1], -1)
    festival.cord(a, b, SAG * k)
    hooks = [festival.hung(a, b, SAG * k, (i + 1) / (HUNG + 1)) for i in range(HUNG)]
    for spot, side in zip(spots, (-1, 1)):
        x, y, z = festival.arm(*spot, side)
        festival.cord((x, y, z), (x, y, z - TIE * k), 0.0)
        hooks.append((x, y, z - TIE * k))
    for i, at in enumerate(hooks if lanterns else ()):
        festival.lantern(at, (74 + (i * 7) % 4 * 6) * k, 300 + i, lanterns == "lit")


def on_the_paving():
    far, near = PANEL.away_at(STREET) + 1.9, 4.5
    flags.lay((-10.5, 10.5, near, far), keep=lambda x, y: abs(x) < y * 0.64 + 0.8)
    unit, row, wide = WOODPILE
    away = PANEL.away_at(row)
    kit.stand(woodpile(3), (across(unit, away), away + 0.22, 0), wide * away / PANEL.focal / 0.84, 0, THING)
    for unit, row, tall, seed in CANDLES:
        away = PANEL.away_at(row)
        wax.group(across(unit, away), away, tall * away / PANEL.focal, seed)
    r = np.random.default_rng(170)
    spots = [(across(float(r.uniform(0, 3600)), a), a, 0.012 + 0.030 * float(r.random()) ** 2) for a in (PANEL.away_at(float(r.uniform(690, 880))) for _ in range(26))]
    foot = [(across(u, 12.5), 12.5 + float(r.uniform(-0.2, 0.1)), 0.03 + 0.05 * float(r.random()) ** 2) for u in (*r.uniform(1300, 1800, 9), *r.uniform(2060, 2330, 7))]
    flags.grit(spots + foot)


def ladle():
    """The soup kitchen's sign, on a bracket out of its wall."""
    from hearth_town import stuff
    away = PANEL.away_at(KITCHEN.row)
    k = away / PANEL.focal
    x, y, z = across(KITCHEN.unit + KITCHEN.s * 0.29, away), away - 0.10, KITCHEN.s * 0.5 * k
    s, size = Shape("ladle-sign", 1).use(stuff.iron()), 158 * k
    s.tube([(x, y + 0.08, z - size * 0.30), (x, y + 0.08, z + size * 0.06)], 0.016, 7)
    s.tube([(x, y + 0.08, z), (x + size * 0.5, y, z)], 0.014, 7)
    s.tube([(x, y + 0.08, z - size * 0.26), (x + size * 0.07, y + 0.05, z - size * 0.06), (x + size * 0.30, y + 0.02, z)], 0.011, 7)
    lx = x + size * 0.40
    s.tube([(lx, y, z), (lx, y, z - size * 0.13)], 0.007, 6)
    s.tube([(lx, y, z - size * 0.12), (lx, y, z - size * 0.62)], 0.017, 8)
    s.lathe([(0.0, -size * 0.17), (size * 0.09, -size * 0.15), (size * 0.155, -size * 0.08), (size * 0.17, 0), (size * 0.155, 0), (size * 0.13, -size * 0.07), (0.01, -size * 0.13)], 22, (lx, y, z - size * 0.60), close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand(lit=False, first=False, lanterns=None, flames=True):
    """`lit`: every window; `first`: the first house's hearth and windows;
    `flames`: on a burning hearth, or only its coals."""
    slope()
    on_the_shelf(lit)
    for h in ROW:
        burns = lit or (first and h is FIRST)
        spot, k = houses.stand(h, PANEL, burns)
        if burns:
            window_light(h, spot, k)
        if h.open:
            hearth.stand(h, spot, k, burns, flames)
    ladle()
    on_the_paving()
    poles(lanterns)
