"""Enamel lamps that hang from a den's ceiling."""
import comickit  # noqa: F401
import kit
import materials as M
from curves import through
from kinds import THING
from kit import Shape
from room import FOCAL, MIDDLE

# The enamel shade: how wide, how far under the ceiling, from its rim up.
SHADE = through([(0.235, -0.47), (0.226, -0.42), (0.180, -0.345), (0.095, -0.292), (0.03, -0.28)], 7)


def hanging_lamps(us, away, ceiling, enamel, cord=0.24):
    """One over each place of `us`, `away` from us, of the material `enamel`,
    on so much of cord."""
    below = ceiling - (cord - 0.24)
    for i, u in enumerate(us):
        s = Shape(f"hanging-lamp{i}", i)
        up = cord - 0.24  # from the shade's own place to the ceiling
        s.use(M.brass()).lathe([(0.07, up - 0.03), (0.07, up)], 28)
        s.use(M.iron()).tube([(0, 0, up - 0.02), (0, 0, -0.24)], 0.008, 8)
        s.use(M.brass()).lathe([(0.030, -0.29), (0.034, -0.24), (0.012, -0.22)], 20)
        s.use(enamel).lathe(SHADE, 64, close=False)
        s.use(M.plain("#fbf4e2", worn=0, rough=0.4)).lathe([(max(r - 0.004, 0.01), z - 0.005) for r, z in SHADE[:0:-1]] + [SHADE[0]], 64, close=False)
        s.use(M.plain("#fffaf0", rough=0.3, worn=0, glow=0.3)).ball((0, 0, -0.41), 0.072, n=3)
        kit.stand(s.mesh(), ((u - MIDDLE) / FOCAL * away, away, below), index=THING)
