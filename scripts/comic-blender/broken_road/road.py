"""The road to the court: the causeway, fallen in at three places, the water
between (shallows-road; `road` in backdrops/shallows-ground.ts)."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from shallows.stonework import ruin

from causeway import FAR, LEVEL, NEAR, Causeway, build_causeway

GAPS = ((-1.37, -0.89), (-0.43, 0.13), (0.53, 0.945))
ROAD = Causeway(
    idol=(2290, 675, 855),
    columns=((889, 610, 350, 5), (1267, 565, 122, 3), (2955, 604, 240, 4)),
    gaps=GAPS)


def chip(s, stuff, at, q):
    """A piece of a cut stone, broken, lying as it fell."""
    r = s.rnd
    x, y, z = at
    wide, deep, high = q * r.uniform(2.0, 2.8), q * r.uniform(1.5, 2.1), q * r.uniform(0.9, 1.4)
    s.use(stuff).box((x, y, z + high * 0.46), (wide, deep, high), q * 0.28, (r.uniform(-0.12, 0.12), r.uniform(-0.12, 0.12), r.uniform(0, 3.1)))


def rubble():
    """What broke off: stones lying by the edges, and some in the water."""
    s = kit.Shape("road-rubble", 5)
    r, stones = s.rnd, (ruin(0), ruin(1))
    for a, b in GAPS:
        for edge, side in ((a, -1), (b, 1)):
            for _ in range(5):
                q = r.uniform(0.022, 0.060)
                chip(s, r.choice(stones), (edge + side * r.uniform(0.09, 0.44), r.uniform(NEAR + 0.65, FAR - 0.12), 0.0), q)
        for _ in range(3):
            q = r.uniform(0.07, 0.13)
            chip(s, r.choice(stones), (r.uniform(a + 0.14, b - 0.14), r.uniform(NEAR + 1.0, FAR), LEVEL - q * 0.7), q)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(camera, look_only=False):
    rubble()
    return build_causeway(camera, ROAD)
