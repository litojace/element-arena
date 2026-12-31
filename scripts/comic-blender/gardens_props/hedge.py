"""A clipped hedge near the eye, and the end of it, cut square."""
import trailkit  # noqa: F401
import kit
import numpy as np
from gardens_moon import moonlight
from kinds import THING
from kit import Shape, hue

from .leafage import DARK, over_faces
from .views import EASELS

E = EASELS["hedge"]
LEFT, RIGHT, TOP, FOOT = 44, 1700, 92, 452
QUIET = ("#6ca677", "#79b183", "#8bbf90")  # near one another: a big face right behind the figures
BACK = 4.1  # how far off its far side is


def stand():
    x0, y0, z1 = E.at(LEFT, TOP)
    x1, _, z0 = E.at(RIGHT, FOOT)
    wide, deep, tall, long = x1 - x0, BACK - y0, z1 - z0, 27 * E.px()
    over_faces("near-hedge", [
        ((x0, y0, z0), (wide, 0, 0), (0, 0, tall), (0, -1, 0.15)),
        ((x1, y0, z0), (0, deep, 0), (0, 0, tall), (1, 0, 0.15)),
        ((x0, y0, z1), (wide, 0, 0), (0, deep, 0), (0, -0.1, 1)),
        ((x0, y0 - 0.004, z1 - long * 0.3), (wide, 0, 0), (0, 0.02, long * 0.5), (0, -0.7, 0.7)),
        ((x0, y0, z0), (wide, 0, 0), (0, -0.02, long * 1.3), (0, -0.9, 0.5)),
    ], long, 21, 1.15, stray=0.24, tones=QUIET)
    s = Shape("near-hedge-dark").use(hue(DARK, worn=0, vary=0))
    s.box(((x0 + x1) / 2, (y0 + BACK) / 2 + 0.01, (z0 + z1) / 2), (wide - 0.02, deep - 0.02, tall - 0.01), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    grass(x0, x1, y0, z0, long)


def grass(x0, x1, y0, z0, long):
    """At its foot, where the shears do not reach."""
    r = np.random.default_rng(8)
    s = Shape("near-hedge-grass", 8)
    greens = [hue(c, worn=0, mottle=0.1) for c in ("#4d7a66", "#6c9c7a", "#8fb98e")]
    for x in np.arange(x0, x1, long * 0.55):
        for _ in range(int(r.integers(1, 5))):
            at, lean, tall = x + r.uniform(-1, 1) * long * 0.5, r.normal(0, 0.45), long * r.uniform(0.6, 1.5)
            y = y0 - r.uniform(0.01, 0.05)
            s.use(greens[int(r.integers(3))]).tube([(at, y, z0 - 0.01), (at + lean * tall * 0.4, y, z0 + tall * 0.6), (at + lean * tall, y - 0.004, z0 + tall)], [0.0028, 0.0022, 0.0004], 5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def night():
    moonlight(way=(0.40, 0.55, -0.74), strong=1.9, sky_strong=1.0)


def build(camera, look_only=False):
    stand()
    night()
    return E.camera
