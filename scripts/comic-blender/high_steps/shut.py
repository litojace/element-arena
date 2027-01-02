"""The old wax over the first flight, set hard, the candles it came from stuck
fast in it (climb-wax)."""
import trailkit  # noqa: F401
import kit
from hearth_town import wax as town
from hearth_town.drape import Skin, pool
from kinds import THING
from kit import Shape
from peaks.props import wax
from peaks_hours import DUSK

from .climb import FLIGHT

# Across the stair, which step, how tall, how stout.
STUBS = ((-0.50, 7, 0.34, 0.072), (-0.36, 7, 0.19, 0.058), (0.44, 5, 0.34, 0.078), (0.57, 5, 0.19, 0.060), (-0.64, 2, 0.32, 0.082))


def build(camera, look_only=False):
    skin = Skin(FLIGHT, 71, fill=0.62, lift=0.045).sheet(0.050)
    r, top, foot = skin.rnd, skin.edges[-1] + 0.4, 0.06
    for i in range(13):
        stout, down = i % 3 == 0, r.random() < 0.45
        half = r.uniform(0.085, 0.14) if stout else r.uniform(0.030, 0.060)
        skin.run(-0.90 + 1.80 * (i + 0.5 + r.uniform(-0.4, 0.4)) / 13, top, foot if down else top - r.uniform(0.4, 0.85) * (top - foot), half, 0.060 + half * 0.55, 0 if down else 0.3, 80 + i)
    skin.fringe(12, 0.046, (1.6, 4.2)).stand("old-wax", wax(0))
    pool(FLIGHT, wax(0), 1.55, 0.95, 0.20, 72)
    s = Shape("wax-stubs", 73)
    for u, step, tall, stout in STUBS:
        y = FLIGHT.foot + step * FLIGHT.deep + 0.22
        town.stub(s, (FLIGHT.middle(y) + u * FLIGHT.half, y, (step + 1) * FLIGHT.rise + 0.09), stout, tall)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    DUSK.light()
    return camera
