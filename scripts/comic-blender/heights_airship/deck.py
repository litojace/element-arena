"""The dream airship's deck (heights-deck): the rail along the back and round
the bow on the right, the wheel on the left, the coil you sleep on in the
middle, the mast behind it, the balloon's belly over it all. Numbers, in the
painter's metres, from scenery/paint/heights-deck.ts."""
import math

from floating_stones import stone
from heights_hours import EVENING
from skyship import Envelope, helm, stay

from . import cargo, joinery
from .views import DEEP

AWAY, STERN, BOW, RX, RZ = 7.2, -9.4, 3.7, 2.3, 4.4
BALLOON = (1800, -330, 1320, 462, 14.0)
steps = lambda a, b, by: [a + by * i for i in range(int((b - a) / by) + 1)]


def side(s):
    """-1 to 0 along the back, 0 to 1 round the bow."""
    if s <= 0:
        return BOW + s * (BOW - STERN), AWAY * DEEP
    a = s * math.pi / 2
    return BOW + RX * math.sin(a), (AWAY - RZ + RZ * math.cos(a)) * DEEP


def outline(y):
    """The deck's two ends, so far away."""
    z = y / DEEP
    round_ = math.sqrt(max(0.0, 1 - ((z - AWAY + RZ) / RZ) ** 2)) if z > AWAY - RZ else 1.0
    return STERN, BOW + RX * round_


def build(camera, look_only=False):
    joinery.planks(outline, 2.35 * DEEP, AWAY * DEEP, 0.31 * DEEP, 3.4, 11)
    joinery.rail(side, (-1, 1), steps(-0.965, 0, 0.0205) + steps(0.05, 0.98, 0.055), (-0.99, -0.86, -0.62, -0.38, -0.14, 0.12, 0.52))
    cargo.mast(2.95, 6.3 * DEEP, 2.62, 2.4, 0.42, 1.02)
    cargo.crate(4.05, 6.0 * DEEP, 0.72, 0.46, 0.4 * DEEP, 3)
    cargo.barrel(-4.6, 6.2 * DEEP, 0.62, 4)
    helm((-2.52, 5.1 * DEEP, 0), 0.42)
    away = camera.away_at(738)
    x, y = camera.spot(1721, away)
    cargo.coil(x, y, 0.60, 1.45)
    unit, row, rx, rz, far = BALLOON
    k = far / camera.focal
    e = Envelope((*camera.spot(unit, far), camera.eye + (camera.horizon - row) * k), rx * k, rz * k)
    e.stand()
    for u, s in ((-0.5, -0.74), (0.72, 0.3)):
        x, y = side(s)
        stay(e.on(u, -1.1), (x, y, joinery.UP), 0.026)
    stone.cloud_light(0.45)
    EVENING.light()
    return camera
