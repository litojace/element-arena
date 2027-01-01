"""The camp's far side near us: meadow, a trodden path, and the camp's rope
fence running right across, the way out toward the Spire beyond it."""
import trailkit  # noqa: F401
import model
import numpy as np
from kinds import LITTLE
from vale import props

from camp.things import rope_fence
from meadow_ground import Meadow
from standing import Place, lay_ground, pebbles, pine_half, small_woods, sow
from trails_end.ground import END

from .views import PANEL

CAST = (1000, 2540)
FENCE = tuple((float(u), 9.75 + 0.18 * np.sin(i * 1.3)) for i, u in enumerate(np.linspace(360, 3350, 16)))


def off_the_path(x, y):
    """Trodden all along this side of the fence, where they train."""
    return np.abs(y - 6.6 - 0.25 * np.sin(x * 0.6)) - 1.15


GROUND = Meadow(off_the_path, level=15.0, seed=8, ragged=1.8)


def plant(p):
    r = p.r
    pines = ((95, 15.0, 1.1), (350, 18.0, 1.1), (3480, 15.5, 1.15), (3240, 19.0, 1.1))
    for i, (u, away, k) in enumerate(pines):
        p.stand(props.pine, i % 5 + 1, u, away, k, i * 1.1, sink=0.02)
    small_woods(p, [(u, pine_half(PANEL, a, k)) for u, a, k in pines], CAST)
    for i, (u, away, k) in enumerate(((600, 12.5, 0.8), (190, 9.6, 0.9), (2960, 13.0, 0.8), (3440, 9.4, 0.9), (1420, 17.0, 0.9), (1960, 26, 1.4))):
        p.stand(props.bush, i % 3 + 1, u, away, k, i * 1.4)
    for i, (u, away, k) in enumerate(((820, 9.3, 0.36), (3010, 9.2, 0.42), (300, 6.2, 0.36), (3300, 5.8, 0.34))):
        p.stand(props.rock, i % 5 + 1, u, away, k, i * 0.8)
    for i in range(190):
        if i % 9 == 0:
            cu, ca = float(r.uniform(0, 3600)), float(r.choice((r.uniform(4.9, 5.3), r.uniform(8.2, 15))))
        u, away = cu + float(r.normal(0, 110)), ca + float(r.normal(0, 0.25))
        x, y = p.camera.spot(u, away)
        if away < 4.9 or p.ground.Lie([[x]], [[y]]).gap[0, 0] < 0.2:
            continue
        p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.34, 0.6)), float(r.uniform(-0.5, 0.5)), LITTLE)


def grit(many=300):
    r = np.random.default_rng(41)
    for _ in range(many):
        yield float(r.uniform(0, 3600)), float(r.uniform(5.2, 8.0))


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, END), GROUND)
    sow(camera, GROUND, [(u, a, 0.16) for u, a in FENCE], count=120_000 if look_only else 420_000, placed=PANEL)
    pebbles(p, grit())
    rope_fence(p, FENCE)
    plant(p)
    model.sun()
    model.sky()
    return camera
