"""The tram's track and its wire: worn sleepers in broken stone, two rails, a
pole with an arm every so often."""
import trailkit  # noqa: F401
import kit
import numpy as np
from coilworks import palette as P
from coilworks.town import insulator
from kinds import LITTLE, THING
from kit import Shape, hue

STONES = ("#6c6d86", "#7f8096", "#565770")


def lay(x0, x1, y, k=1.0, seed=2, at=(0, 0, 0), turn=0.0):
    """Along the picture, its middle at `y`; `k`: 1 for a tram 2.3 long.
    `at`, `turn`: then moved there and turned, for one that runs away from us."""
    r = np.random.default_rng(seed)
    s = Shape("track", seed)
    x = x0
    while x < x1:
        s.use(kit.timber("#82655a", "#4a383e")).box((x, y, 0.025 * k), (0.085 * k, 0.64 * k, 0.05 * k), 0.008 * k, (0, 0, float(r.uniform(-0.03, 0.03))))
        x += 0.155 * k
    for dy in (-0.20, 0.20):
        s.use(P.steel(1)).box(((x0 + x1) / 2, y + dy * k, 0.080 * k), (x1 - x0, 0.030 * k, 0.050 * k), 0.006 * k)
        s.use(P.steel(2)).box(((x0 + x1) / 2, y + dy * k, 0.055 * k), (x1 - x0, 0.060 * k, 0.014 * k), 0.003 * k)
    kit.stand(s.mesh(), at, 1.0, turn, THING)
    b = Shape("ballast", seed)
    for _ in range(int((x1 - x0) / k * 110)):
        b.use(hue(STONES[int(r.integers(3))], worn=0.2, vary=0)).ball((float(r.uniform(x0, x1)), y + float(np.clip(r.normal(0, 0.24), -0.44, 0.44)) * k, 0.0), float(r.uniform(0.018, 0.038)) * k, (1, 1, 0.7), 1, 0.4)
    kit.stand(b.mesh(), at, 1.0, turn, LITTLE)


def across(camera, far, near, k, seed):
    """From one place in the picture to another, each (across, row)."""
    a, b = ((*camera.spot(unit, camera.away_at(row)),) for unit, row in (near, far))
    dx, dy = b[0] - a[0], b[1] - a[1]
    lay(0.0, float(np.hypot(dx, dy)), 0.0, k, seed, (*a, 0), float(np.arctan2(dy, dx)))


def pole(s, x, y, tall, reach, thick=0.03):
    """An iron pole and the arm its wire hangs from; gives where that is."""
    s.use(P.iron()).tube([(x, y, -0.02), (x, y, tall)], [thick * 1.15, thick], 12)
    s.lathe([(thick * 2.2, -0.01), (thick * 2.0, thick * 1.2), (thick * 1.2, thick * 2.4)], 16, (x, y, 0))
    for z in (tall * 0.30, tall * 0.93):
        s.lathe([(thick * 1.02, z - thick * 0.5), (thick * 1.45, z), (thick * 1.02, z + thick * 0.5)], 14, (x, y, 0))
    up = tall * 0.93
    s.use(P.steel(1)).tube([(x, y, up), (x + reach, y, up)], thick * 0.55, 8)
    s.use(P.iron()).tube([(x, y, tall * 0.995), (x + reach * 0.93, y, up + thick * 0.4)], thick * 0.30, 6)
    end = x + reach * 0.96
    s.tube([(end, y, up), (end, y, up - thick * 4.9)], thick * 0.22, 8)      # the rod the insulator is threaded on
    insulator(s, end, y, up - thick * 4.4, thick * 1.15, 3, core=True)
    s.use(P.copper()).ball((end, y, up - thick * 4.9), thick * 0.45, n=2)
    return end, y, up - thick * 4.9


def wire(s, a, b, sag, thick=0.007):
    t = np.linspace(0, 1, 25)[:, None]
    line = np.asarray(a) * (1 - t) + np.asarray(b) * t
    line[:, 2] -= 4 * sag * (t * (1 - t))[:, 0]
    s.use(P.copper()).tube([tuple(p) for p in line], thick, 6)
