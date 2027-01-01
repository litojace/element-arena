"""Straight ahead under the vines. The posts stand on row 708, the lattice
behind them on row 674. Everything is laid out in the comic's picture units
(scenery/paint/shade-pergola.ts); that evening it is seen from farther along,
and past its end comes its mirror."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
POSTS_AT, LATTICE_AT = PANEL.away_at(708), PANEL.away_at(674)
POSTS = (330, 1010, 2590, 3270)
OPEN = (1010, 2590)                 # no lattice between
BENCH = 1800
ALONG, END = 860, 3600


def on(unit, row, away=POSTS_AT):
    """A point of the picture, so far off: across, away, up."""
    k = away / PANEL.focal
    return (unit - 1800) * k, away, PANEL.eye + (PANEL.horizon - row) * k


def standing(units, along):
    """Where things stand in the picture, by day or from farther along."""
    if not along:
        return tuple(units)
    return tuple(sorted(u - ALONG for u in (*units, *(2 * END - u for u in units))))


def spans(spans_, along):
    if not along:
        return tuple(spans_)
    return tuple(sorted((a - ALONG, b - ALONG) for a, b in (*spans_, *((2 * END - b, 2 * END - a) for a, b in spans_))))
