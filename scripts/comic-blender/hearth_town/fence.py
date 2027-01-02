"""The village's fence: split posts side by side on two rails."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape

from . import stuff

TALL = 0.66
WOOD = ("#7a5a4e", "#8a6858", "#6c4e46")


def stand(ends, away, seed, tall=TALL):
    """From x to x, its foot `away` from us."""
    k = tall / TALL
    start, end = ends[0] / k, ends[1] / k
    s = Shape("street-fence", seed)
    wood = [stuff.wood(c) for c in WOOD]
    x = start
    while x < end:
        w, top = s.rnd.uniform(0.13, 0.19), TALL + s.rnd.uniform(-0.05, 0.05)
        s.use(s.rnd.choice(wood)).slab([(x, 0), (x + w - 0.012, 0), (x + w - 0.012, top - 0.05), (x + w / 2, top), (x, top - 0.04)], -0.03, 0.03)
        x += w
    s.use(wood[2])
    for z in (0.18, 0.46):
        s.box(((start + end) / 2, 0.05, z), (end - start, 0.05, 0.07), 0.008)
    kit.stand(s.mesh(), (0, away, 0), k, index=THING)
