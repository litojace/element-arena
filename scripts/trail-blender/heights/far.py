"""Dozy Heights' far picture: the evening sky, the sea of cloud to its edge,
and small floating stones with a house or a tree on them."""
import cloudsea
import kit
import lamps
from camera import FAR, UNIT
from clouds import cloud
from kinds import THING
from kit import Shape, hue

from . import palette as P
from .crescent import crescent
from .light import evening
from .props import islet, pillow_house, puff_tree

BOTTOM = 420
MOON = (10.8, 129, 0.35)  # across (Blender units), its row, its radius
CLOUDS = ((4.6, 214, 3.0, 26), (16.2, 150, 2.4, 20), (22.6, 222, 3.4, 28), (30.0, 172, 2.8, 24))
# Each small stone: across, the row its turf is on, how wide, what is on it.
STONES = ((2.9, 268, 0.62, "home"), (7.4, 283, 0.42, "trees"), (12.9, 262, 0.66, "homes"), (18.4, 280, 0.46, "home"), (24.1, 266, 0.62, "trees"), (29.2, 282, 0.44, "home"), (33.6, 264, 0.6, "homes"))


def hung(x, row, y):
    """A point so far off that shows on this row."""
    return x, y, (400 - row) / UNIT / FAR.cos - y * FAR.sin / FAR.cos


def small_stones():
    home = [pillow_house("far-home", c, None, False, i) for i, c in enumerate((P.ROSE, P.MINT, P.BUTTER))]
    trees = [puff_tree(P.TEAL_LEAF, 21), puff_tree(P.VIOLET_LEAF, 22)]
    for i, (x, row, r, what) in enumerate(STONES):
        s = Shape("islet", i)
        islet(s, r, r * 0.95)
        at = hung(x, row, 6.0 + i % 3)
        kit.stand(s.mesh(), at, index=THING)
        on = lambda mesh, dx, dy, k: kit.stand(mesh, (at[0] + dx * r, at[1] + dy * r, at[2] + 0.03), k * r, index=THING)
        if what != "trees":
            on(home[i % 3], -0.10, 0.0, 0.74)
        if what == "homes":
            on(home[(i + 1) % 3], -0.62, 0.25, 0.55)
        on(trees[i % 2], 0.58, 0.05, 0.62)
        if what == "trees":
            on(trees[(i + 1) % 2], -0.05, -0.1, 0.85)
            on(trees[i % 2], -0.60, 0.1, 0.55)


def build(layout):
    width = layout["farWidth"] / UNIT
    cloudsea.spread(-1.5, width + 1.5, 6.0, 16.0, -1.55, seed=740, size=0.62, swell=0.42, every=2.4)
    # its edge closes low behind the last heaps, or the sky shows under them
    cloudsea.bank(-1.5, width + 1.5, 16.2, -1.12, seed=760, size=0.5, broken=0.10)
    small_stones()
    s = Shape("moon")
    s.use(hue("#fff6dc", second="#ffe6b0", glow=1.0, mottle=0.06, worn=0))
    crescent(s, (0, 0, 0), MOON[2], 0.05, 0.6)
    kit.stand(s.mesh(), hung(MOON[0], MOON[1], 70.0), index=THING)
    for i, (x, row, wide, puffs) in enumerate(CLOUDS):
        cloud(i, x, row, wide, puffs, flat=0.30)
    evening()
    lamps.kindle()
    return FAR, (0, layout["farWidth"], 0, BOTTOM)
