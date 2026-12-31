"""The boardwalk close: open planks where the cast stands, a crate, the lamp,
a lobster pot and a coil of rope to the left, the bakery and its neighbour
behind on the right (backdrops/shallows-ground.ts, `dockClose`, names where
each thing's foot is). The Flats or the tide show past it."""
import trailkit  # noqa: F401
import kit
import things as kinds_of
from kinds import THING
from shallows import props

from shallows_light import daylight
from standing import Place

from . import deck, homes, things
from .views import PANEL


def clutter(p):
    """What lies on the planks (across, the row its near side shows on)."""
    crate, pot = PANEL.away_at(684) + 0.21, PANEL.away_at(702) + 0.12
    p.stand(kinds_crate, 1, 516, crate, 1.26, 0.06)
    x, y, _ = p.at(518, crate)
    kit.stand(p.mesh(props.crab_pot, 1), (x, y, 0.32 * 1.26 + 0.012), 0.98, -0.05, index=THING)
    p.stand(things.lamp, 1, 684, PANEL.away_at(684))
    p.stand(props.crab_pot, 2, 812, pot, 1.10, 0.10)
    p.stand(things.coil, 1, 942, PANEL.away_at(724) + 0.16, 0.93, 0.4)


def kinds_crate(seed):
    return kinds_of.crate(seed)


def build(camera, look_only=False):
    p = Place(PANEL, deck.Deck())
    deck.lay()
    deck.moorings(((72, 361), (918, 1243, 1566, 1870, 2141)), PANEL.away_at(671))
    clutter(p)
    homes.build()
    daylight()
    return camera
