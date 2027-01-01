"""The pictures the page loads (welcome-deck/painted/): how sharp each is kept,
in pixels to one of the comic's units, and how small it is saved."""
from collections import defaultdict

from measure import UNIT, WIDE

SCALE = defaultdict(lambda: 1.3, ship=0.8, balloon=0.8, pennant=1.1, sky=0.8, sea=0.8, clouds=0.6)  # what you look at closely is kept sharper
QUALITY = defaultdict(lambda: 80, ship=76, balloon=76, sea=72)
BELLY_ROW = 147.0  # just under the lowest row of the balloon's belly


def balloon_window(box):
    """The belly's window: it hangs from the top of any screen."""
    half = box["w"] * UNIT / 2
    return WIDE / 2 - half, WIDE / 2 + half, BELLY_ROW - box["h"] * UNIT, BELLY_ROW
