"""The marsh's cover: hollow logs and stone frogs, no two alike, each inside
its solid footprint with its foot along the front edge (cut.py checks it)."""
import courtkit  # noqa: F401
import bpy

from game_view import place

from . import frogs, logs


def _joined(parts):
    """One piece of cover is one thing to hide, show and draw round."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    return parts[0]


# Its slab, out to the solid box (units: half its width, front to back, high);
# then the pad's radius and height, and how big the frog is.
SLAB, SLAB_DEEP, SLAB_HIGH = 0.385, 0.965, 0.035
PAD, PAD_HIGH, FROG = 0.345, 0.060, 0.860


def stone_frog(foot, second):
    """One asleep; the other awake, a little one asleep at its feet, where it
    hides neither its own face nor the big one's."""
    x, y, w, h = foot
    a, front, _ = (float(v) for v in place(x + w / 2, y + h - 1.5))
    at = (a, front + PAD + 0.045, SLAB_HIGH)
    out = frogs.flagstone((a, front, 0.0), SLAB, SLAB_DEEP, SLAB_HIGH, 4 if second else 3) + frogs.lily_base(at, PAD, PAD_HIGH, 2 if second else 1)
    seat = (a, at[1] + 0.03, SLAB_HIGH + PAD_HIGH * 0.9)
    if not second:
        return out + frogs.frog(seat, FROG, 0.10)
    small = (a - 0.160, at[1] - 0.155, seat[2])
    return out + frogs.frog(seat, FROG * 0.83, -0.22, asleep=False) + frogs.frog(small, 0.36, 0.25, asleep=True, mossy=0.3)


def cover(layout):
    out, seen = [], {True: 0, False: 0}
    for i, o in enumerate(layout["cover"]):
        foot, long = (o["x"], o["y"], o["w"], o["h"]), o["w"] > 120
        second = seen[long] % 2 == 1
        seen[long] += 1
        parts = logs.log(f"log-{i}", foot, logs.BROKEN if second else logs.SAWN, second, 60 + 7 * i) if long else stone_frog(foot, second)
        out.append(_joined(parts))
    return out
