"""The yard at any hour: its fence of rail ends, the two great magnets its gate
stands between, the carts, the lamp."""
import trailkit  # noqa: F401
import kit
from coil_town import cinders, lamps
from coil_town.power import EAST
from coilworks import palette as P
from coilworks.machines import cart
from coilworks.props import magnet
from kinds import THING
from kit import Shape, hue

from .views import PANEL

# Where today's stand (backdrops/switchyard.ts): across, the foot's row.
MAGNETS = ((1290, 672, ("#d9503f", "#ef8468"), 1), (2310, 672, ("#4a6fd8", "#7ea2f4"), -1))
TALL = 420
FENCE, POST = 636, 168                      # its feet's row, how high
OPEN = (1210, 2392)                         # the gate
LAMP = (686, 430)
CART = 1.30
PAINTS = (("#a96a58", "#d59478"), ("#5b9a8c", "#8accb4"), None)


def fence():
    s = Shape("yard-fence", 7)
    y = PANEL.away_at(FENCE)
    k = y / PANEL.focal
    for i, unit in enumerate(range(-30, 3650, 74)):
        if not OPEN[0] < unit < OPEN[1]:
            x = PANEL.spot(unit, y)[0]
            s.use(P.iron()).box((x, y, POST * k / 2 - 0.03), (17 * k, 17 * k, POST * k * s.rnd.uniform(0.96, 1.05)), 0.010)
    for a, b in ((-60, OPEN[0]), (OPEN[1], 3660)):
        x0, x1 = PANEL.spot(a, y)[0], PANEL.spot(b, y)[0]
        for up in (52, 138):
            s.use(P.steel(1)).box(((x0 + x1) / 2, y - 14 * k, up * k), (x1 - x0, 9 * k, 15 * k), 0.008)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def magnets():
    for unit, row, paint, side in MAGNETS:
        away = PANEL.away_at(row) + 0.35
        size = TALL * away / PANEL.focal / 1.2
        x, y = PANEL.spot(unit, away)
        kit.stand(magnet(paint, side, 40 + side), (x, y, -0.02), size, 0.0, THING)


def carts(spots):
    """`spots`: across, how far back, how high, how tipped, which paint."""
    meshes = [cart(850 + i, hue(p[0], second=p[1], mottle=0.2, worn=0.4) if p else P.steel(0), closed=True) for i, p in enumerate(PAINTS)]
    for unit, back, up, tip, paint in spots:
        away = PANEL.away_at(720) + 0.26 * CART + back
        o = kit.stand(meshes[paint], (PANEL.spot(unit, away)[0], away, up * CART), CART, 0, THING)
        o.rotation_euler.y = tip


def stand(spots, lamp, pools=(), toward=-1):
    cinders.lay(PANEL, pools)
    fence()
    magnets()
    carts(spots)
    lamps.stand(PANEL, lamp, *LAMP, "east", EAST, toward)
