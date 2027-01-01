"""The town's roofs along the horizon, the Ring on its rise behind them;
`town` is the roofs alone, `row` where the nearer ones meet the street."""
import trailkit  # noqa: F401
import kit
from coil_town import ring_afar, rows
from coil_town.rows import House
from coilworks.town import town_house
from kinds import THING
from kit import Shape, hue

RING = (1872, 378, 420, 46.0)
AWAY = (40.0, 34.0)                  # the two rows they stand in, by turns
FLOORS, ROOFS, WALLS = (1, 2, 1, 2, 1), ("gable", "vault", "flat", "gable", "vault", "spool"), ("slate", "plum", "teal", "rust")
STREET = "#3a3b5e"


def stand(camera, power, live=True):
    """`live`: has the Ring its current."""
    ring_afar.stand(camera, *RING, live)
    town(camera, power)


def town(camera, power, row=534, large=1.0):
    """`large`: how much larger they show than on the horizon."""
    x, k = -20, 0
    while x < 3660:
        side = "west" if x < 1800 else "east"
        h = House(x, 0, (74 + (k % 4) * 7) * large, FLOORS[k % 5], ROOFS[k % 6], WALLS[k % 4], side, 210 + k, ("copper", "patina")[(k // 3) % 2])
        away = AWAY[k % 2]
        size = h.s * away / camera.focal / rows.WIDE
        px, py = camera.spot(x, away)
        foot = camera.eye + (camera.horizon - (row + (k % 2) * 14)) * away / camera.focal
        lit = side in power and (k * 7) % 5 != 0             # not everyone is home
        kit.stand(town_house(h.seed, h.floors, h.roof, h.wall, lit, h.metal, rows.DOORS[side], rows.STRIPES[side], rows.GLASS, closed=True), (px, py, foot), size, index=THING)
        x += (84 + (k % 3) * 9) * large
        k += 1
    s = Shape("street-dark", 2).use(hue(STREET, second="#42446a", mottle=0.3, grain=0.6, worn=0, vary=0))
    far = min(AWAY) - 0.5
    edge = camera.eye + (camera.horizon - (row + 3)) * far / camera.focal
    s.sheet([[(-60, 1.5, -0.2), (60, 1.5, -0.2)], [(-60, far, edge), (60, far, edge)]], both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
