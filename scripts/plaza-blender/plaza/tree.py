"""The Plaza's trees, in two pictures: the trunk, which stands still, and the
crown with its limbs, which sways over it. Both are cut from one grown tree
(plants/), where the crown's picture ends."""
import dataclasses

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import DOWN, UP, UNIT
from kinds import LITTLE, THING
from plants.grove import fruits
from plants.species import HABITS, Tree

from . import palette as P
from .cutting import above, below
from .seam import BACK, HOLD, OVER, join

# The game knows two trunks (hub-art/gfx.ts tree()): 1 is under cherries and
# limes, 0 under the rest. Crowns that share one share its bark and its bend.
BARE = dict(fork=0.40, lean=0.0)
STEMS = {"0": dataclasses.replace(HABITS["oak"], **BARE), "1": dataclasses.replace(HABITS["cherry"], **BARE)}
CROWNS = {"cherry": ("cherry", "1"), "lime": ("cherry", "1"), "autumn": ("oak", "0"), "green": ("oak", "0"), "mint": ("oak", "0"), "deep": ("fruit", "0")}
WIDE, TALL = 1.02 / UNIT, 1.05 / UP   # a crown's px of width to the tree's size


def lifted(crown):
    """The same crown for eyes that look down on it: drawn in and up, or its
    near half would hide the limbs and hang below its picture."""
    def parts(r):
        return [(x * 0.80, y * 0.72, 0.62 + (z - 0.42) * 0.70, a * 1.02, b * 1.02, c * 1.02) for x, y, z, a, b, c in crown(r)]
    return parts


def canopy(key):
    """`can:<leaves>:<width>:<seed>:<fruit color>`, its foot at the anchor."""
    _, kind, wide, seed, fruit = key.split(":")
    look, stem = CROWNS[kind]
    if fruit != "undefined":
        look = "fruit"
    w = int(wide)
    tall = round(w * 58 / 150)
    # What it bears and how it grows are its kind's; its trunk is the stem's.
    how = dataclasses.replace(HABITS[look], crown=lifted(HABITS[look].crown), trunk=STEMS[stem].trunk, twigs=440, bark=STEMS[stem].bark, **BARE)
    tree = Tree(how, int(seed) + len(kind) * 100, P.GREENS[kind])
    at, size = (0, BACK / DOWN, -(tall - HOLD) / UP), (w * WIDE, w * WIDE, w * TALL)
    # The picture reaches 12 px past the crown's width on each side.
    within((tree.wood[0], tree.leaves), (w / 2 + 10) / UNIT / size[0])
    low = join(tall) - OVER
    wood = above(tree.wood[0], low / UP / size[2])
    kit.stand(wood, at, size, index=THING)
    kit.stand(tree.leaves, at, size, index=LITTLE)
    if fruit != "undefined":
        kit.stand(fruits(tree, fruit, 13, 0.036, int(seed), size[0] / size[2]), at, size, index=THING)


def within(meshes, room):
    """Draws in whatever reaches past `room` to either side, the outer fifth
    of it only: a crown's picture has an edge, and its trunk stays put."""
    keep = 0.8 * room
    for mesh in meshes:
        at = np.empty(len(mesh.vertices) * 3, np.float32)
        mesh.vertices.foreach_get("co", at)
        x = at[0::3]
        far = np.abs(x) > keep
        x[far] = np.sign(x[far]) * (keep + (room - keep) * np.tanh((np.abs(x[far]) - keep) / (room - keep)))
        mesh.vertices.foreach_set("co", at)


def trunk(key):
    """`trunk:<height>:<which stem>`: the tree under its crown, and its roots."""
    _, tall, stem = key.split(":")
    tall = int(tall)
    w = tall * 150 / 58
    tree = Tree(STEMS[stem], 1, P.GREENS["green"])
    size = (w * WIDE, w * WIDE, w * TALL)
    for i, mesh in enumerate(tree.wood):
        mesh = above(mesh, 0.0)
        kit.stand(below(mesh, join(tall) / UP / size[2]) if i == 0 else mesh, (0, BACK / DOWN, 0), size, index=THING)
