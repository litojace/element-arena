"""Trees and bushes to stand about: a few grown of each kind, and set again
turned, mirrored and at another size, so that no two in sight are alike."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE
from plaza import palette as P

from .species import Tree

VARIANTS = 3


class Grove:
    """Grows a tree the first time it is asked for."""

    def __init__(self):
        self.grown = {}

    def tree(self, habit, greens, variant):
        key = habit, greens, variant % VARIANTS
        if key not in self.grown:
            self.grown[key] = Tree(habit, 100 * (variant % VARIANTS) + len(habit) + 7, P.GREENS[greens])
        return self.grown[key]

    def stand(self, habit, greens, variant, at, tall, turn=0.0):
        """One of them, its foot at `at` and `tall` units high."""
        tree = self.tree(habit, greens, variant)
        for mesh in (*tree.wood, tree.leaves):
            kit.stand(mesh, at, tall, turn + variant * 2.1, index=LITTLE, mirror=bool(variant // VARIANTS % 2))
        return tree


def in_sight(tree, many, apart, rnd, viewer=-0.15):
    """Some of a plant's ends that look our way, none too near another: the
    place of each and the way it looks."""
    tips, outs = tree.ends
    spots = []
    for i in rnd.sample(range(len(tips)), len(tips)):
        if outs[i][1] < viewer and all(math.dist(tips[i], q) > apart for q, _ in spots):
            spots.append((tips[i], outs[i]))
        if len(spots) == many:
            break
    return spots


def over_the_skirt(tree, spots, share):
    """The spots that are not on the lowest `share` % of the plant's ends: what
    hangs there shows under the leaves, cut or come loose."""
    low = np.percentile(np.asarray(tree.ends[0])[:, 2], share)
    return [(at, out) for at, out in spots if at[2] >= low]


def flowers(name, tree, colors, many, size, seed, glow=0.0, squash=1.0, apart=2.4):
    """Blossoms on the ends that look our way, `apart` of their own size from
    each other; `glow` lifts those in the shade, `squash` undoes a plant made lower than it is wide."""
    s = kit.Shape(name, seed)
    for i, (at, out) in enumerate(over_the_skirt(tree, in_sight(tree, many, size * apart, s.rnd), 22)):
        blossom(s, at + out * size * 1.2, out, colors[i % len(colors)], size, glow, squash)
    return s.mesh()


def fruits(tree, color, many, size, seed, squash=1.0):
    """Round fruit that hangs from the crown's ends by a stalk; `squash` undoes
    a crown made taller than it is wide. None hangs from the lowest ends: under
    the leaves it would seem to float."""
    s = kit.Shape("fruit", seed)
    skin, stalk = kit.hue(color, rough=0.3, mottle=0.06, bump=0.02, worn=0, vary=0), kit.hue(P.BARK_DARK, worn=0, vary=0)
    for at, out in over_the_skirt(tree, in_sight(tree, many, size * 3.2, s.rnd, -0.5), 14):
        x, y, z = (float(v) for v in at + out * size * 1.3)
        s.use(skin).ball((x, y, z - size * squash), size, (1, 1, 0.94 * squash), 3)
        s.use(stalk).tube([(x, y, z - size * 0.2), (x + size * 0.2, y, z + size * 0.6)], size * 0.11, 5)
    return s.mesh()


def blossom(s, at, out, color, size, glow=0.0, squash=1.0):
    """Five round petals and a golden heart, opened the way it grows and up."""
    from mathutils import Vector
    way = (Vector(out) + Vector((0, -0.45, 0.35))).normalized()
    side = way.cross(Vector((0, 0, 1))).normalized()
    up, at = side.cross(way), Vector(at)
    tall = lambda v: Vector((v.x, v.y, v.z * squash))
    s.use(kit.hue(color, rough=0.8, mottle=0.05, bump=0.0, worn=0, vary=0.03, glow=glow))
    for i in range(5):
        a = i * math.tau / 5 + s.rnd.uniform(-0.1, 0.1)
        s.ball(at + tall(side * math.cos(a) + up * math.sin(a)) * size * 0.55, size * 0.46, (1, 0.75, squash), 2)
    s.use(kit.hue("#ffcf4a", worn=0, vary=0)).ball(at + tall(way) * size * 0.3, size * 0.26, (1, 1, squash), 2)
