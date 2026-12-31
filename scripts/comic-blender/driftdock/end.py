"""Driftdock's end: the planks stop, the Flats open past them (`dockEnd` in
backdrops/shallows-ground.ts names where each thing's foot is)."""
from shallows_light import daylight
from standing import Place

from . import deck, mid, things
from .views import PANEL

UNTIL, FOOT = 1972, -0.135  # where it stops, across; the sand its posts stand on


def build(camera, look_only=False):
    p = Place(PANEL, deck.Deck())
    deck.lay(UNTIL, FOOT)
    deck.moorings(((480, 845, 1185, 1545, 1868),), PANEL.away_at(671))
    deck.corner_post(UNTIL, FOOT)
    p.stand(mid.kinds_crate, 1, 516, PANEL.away_at(684) + 0.21, 1.26, 0.06)
    p.stand(things.lamp, 1, 684, PANEL.away_at(684))
    p.stand(things.coil, 1, 942, PANEL.away_at(724) + 0.16, 0.93, 0.4)
    daylight()
    return camera
