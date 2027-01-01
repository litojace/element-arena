"""A plank on two brackets."""
import comickit  # noqa: F401
import kit
from kinds import THING
from room import on_wall


def shelf(x0, x1, row, plank, bracket):
    """From x0 to x1, its top at `row`."""
    s = on_wall("shelf", x0, row)
    long, deep = x1 - x0, 34.0
    s.use(plank).box((long / 2, -deep / 2, -5), (long, deep, 10), 1.6)
    s.use(bracket)
    for x in (30, long - 30):
        s.slab([(x - 4, -34), (x + 4, -34), (x + 4, -10), (x - 4, -10)], -5, 0)
        s.tube([(x, -4, -31), (x, -14, -22), (x, -26, -11)], 3.0, 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
