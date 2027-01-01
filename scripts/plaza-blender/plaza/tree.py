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

from . import crowns
from . import palette as P
from .cutting import above, below
from .seam import BACK, HOLD, OVER, join

# The game knows three trunks (hub-art/gfx.ts tree()): 1 is a birch's, under
# limes, 2 a cherry's, 0 under the rest. Crowns that share one share its bark and its bend.
STEMS = {"0": ("oak", 0.040), "1": ("birch", 0.030), "2": ("cherry", 0.036)}
CROWNS = {   # which leaves, which crown, which stem
    "green": ("oak", crowns.broad, "0"), "mint": ("oak", crowns.broad, "0"), "autumn": ("oak", crowns.broad, "0"),
    "deep": ("fruit", crowns.round_, "0"), "lime": ("birch", crowns.slim, "1"), "cherry": ("cherry", crowns.spread, "2"),
}
WIDE, TALL = 1.02 / UNIT, 1.05 / UP   # a crown's px of width to the tree's size


def grown(stem, tall, seed, leaves="oak", crown=crowns.broad, greens="green"):
    """The tree on this stem: the trunk goes by the stem and its height alone
    (it leans one way or the other), the rest by the seed."""
    bark, thick = STEMS[stem]
    how = dataclasses.replace(HABITS[leaves], crown=crown, trunk=thick, bark=HABITS[bark].bark, twigs=430, fork=0.40, lean=0.13, limb=0.62,
                              hand=1 if tall % 2 else -1, roots=5, light=(0.40, 0.34, 0.30))
    return Tree(how, seed, P.GREENS[greens])


def canopy(key):
    """`can:<leaves>:<width>:<seed>:<fruit color>`, its foot at the anchor."""
    _, kind, wide, seed, fruit = key.split(":")
    leaves, crown, stem = CROWNS["deep" if fruit != "undefined" else kind]
    w = int(wide)
    tall = round(w * 58 / 150)
    tree = grown(stem, tall, int(seed) + len(kind) * 100, leaves, crown, kind)
    at, size = (0, BACK / DOWN, -(tall - HOLD) / UP), (w * WIDE, w * WIDE, w * TALL)
    # The picture reaches 12 px past the crown's width on each side.
    within((tree.wood[0], tree.leaves), (w / 2 + 10) / UNIT / size[0])
    lower((tree.wood[0], tree.leaves), size, w * 0.88 + 7 - at[1] * DOWN - at[2] * UP)
    low = join(tall) - OVER
    wood = above(tree.wood[0], low / UP / size[2])
    kit.stand(wood, at, size, index=THING)
    kit.stand(tree.leaves, at, size, index=LITTLE)
    if fruit != "undefined":
        kit.stand(fruits(tree, fruit, 13, 0.036, int(seed), size[0] / size[2]), at, size, index=THING)


def eased(v, room):
    """`v`, its part past four fifths of `room` drawn in, so none passes it."""
    keep = 0.8 * room
    return np.where(v > keep, keep + (room - keep) * np.tanh((v - keep) / (room - keep)), v)


def within(meshes, room):
    """Draws in whatever reaches past `room` to either side: a crown's
    picture has an edge, and its trunk stays put."""
    for mesh in meshes:
        at = np.empty(len(mesh.vertices) * 3, np.float32)
        mesh.vertices.foreach_get("co", at)
        at[0::3] = np.sign(at[0::3]) * eased(np.abs(at[0::3]), room)
        mesh.vertices.foreach_set("co", at)


def lower(meshes, size, room):
    """The same for a crown's top: what would be drawn more than `room` px
    over its foot. Further back is higher up the picture."""
    for mesh in meshes:
        at = np.empty(len(mesh.vertices) * 3, np.float32)
        mesh.vertices.foreach_get("co", at)
        rise = at[2::3] * size[2] * UP + at[1::3] * size[1] * DOWN
        at[2::3] += (eased(rise, room) - rise) / (size[2] * UP)
        mesh.vertices.foreach_set("co", at)


def trunk(key):
    """`trunk:<height>:<which stem>`: the tree under its crown, and its roots."""
    _, tall, stem = key.split(":")
    tall = int(tall)
    w = tall * 150 / 58
    tree = grown(stem, tall, 1)
    size = (w * WIDE, w * WIDE, w * TALL)
    for i, mesh in enumerate(tree.wood):
        mesh = above(mesh, 0.0)
        kit.stand(below(mesh, join(tall) / UP / size[2]) if i == 0 else mesh, (0, BACK / DOWN, 0), size, index=THING)
