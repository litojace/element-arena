"""The low wall round Crabalot's court, as he built it: patted up out of wet
sand, battlements on it, and a tower out of the bucket now and then."""
from . import kingdom
from .views import PANEL

from raid_lagoon import castle, molded
from built import Built

FOOT = PANEL.away_at(598)                  # how far away its foot is
WIDE, HIGH = 60, 42                        # px, as its plans are
MERLON, GAP, TOOTH = 40, 27, 17
# Across the picture, how wide, how high, how many battlements (px).
TOWERS = ((150, 96, 88, 8), (905, 120, 104, 9), (1330, 84, 74, 7), (2330, 84, 74, 7), (2810, 120, 104, 9), (3480, 96, 88, 8))


def stands():
    """Each tower's middle and front, in px."""
    for unit, wide, high, teeth in TOWERS:
        yield kingdom.px(*PANEL.spot(unit, FOOT - 0.04)), wide, high, teeth


def build():
    (x0, front), (x1, _) = (kingdom.px(*PANEL.spot(u, FOOT)) for u in (-450, 4050))
    middle = front - WIDE / 2 * 0.65
    molded.bank("court-wall", (x0, middle), (x1, middle), WIDE, HIGH, 11, bricked=True)
    towers = tuple(stands())
    for k, ((x, y), wide, high, teeth) in enumerate(towers):
        castle.tower(f"court-tower-{k}", x, y, wide, high, teeth, 40 + k)
    for k in range(int((x1 - x0) / (MERLON + GAP))):
        x = x0 + k * (MERLON + GAP) + MERLON / 2
        if all(abs(x - at[0]) > wide / 2 + MERLON / 2 + 2 for at, wide, *_ in towers):
            molded.tooth(f"court-merlon-{k}", x, front - 11, 0, MERLON, 17, HIGH - 1, HIGH + TOOTH, 300 + k)
    s = Built("court-shells")
    for (x, y), wide, high, _ in towers:
        castle.window(s, x, y, high * 0.34, wide * 0.19, high * 0.27)
    for k in range(int((x1 - x0) / 134)):
        x = x0 + 67 + k * 134
        if all(abs(x - at[0]) > wide / 2 + 9 for at, wide, *_ in towers):
            castle.shell(s, x, front + 1, 11, 15 + 3 * (k % 2), castle.SHELLS[k % 3])
    s.done().visible_shadow = False  # pressed into the wall, they throw none
    kingdom.at_sundown("court-", kingdom.SHADED)
