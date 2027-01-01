"""The court's cover: piles of ice and slate, blocks of glacier ice by the
shore, and stands of pine. Each stands in a low drift that fills its solid
footprint, its foot along the front edge; no two are alike. The pines' tips
may pass the back edge as far as they did before (spill.py)."""
import bpy
import courtkit  # noqa: F401
import kit
from kinds import THING

from game_view import place

from . import blocks, pines, snow

ICE, ROCK = "ice", "rock"
# What a piece is built of: (kind, from and to across its width (0 to 1), how
# far behind its front edge (px), how deep (px), how high (drawn px), and how
# the block broke). Nearer ones last.
PILE = (
    (ROCK, 0.56, 0.99, 20, 24, 20, dict(seed=5)),
    (ICE, 0.14, 0.68, 17, 20, 36, dict(seed=11, lean=-0.10, peak=0.42)),
    (ROCK, 0.01, 0.32, 5, 17, 17, dict(seed=7)),
    (ROCK, 0.76, 0.99, 4, 13, 12, dict(seed=9)),
    (ICE, 0.34, 0.74, 3, 14, 21, dict(seed=23, lean=0.15, peak=0.45, sides=6)),
)
LEANING = (
    (ICE, 0.40, 0.80, 19, 19, 37, dict(seed=31, lean=0.32, peak=0.34, sides=6)),
    (ICE, 0.10, 0.50, 15, 20, 31, dict(seed=34, lean=-0.30, peak=0.40, sides=6)),
    (ROCK, 0.68, 0.99, 6, 20, 18, dict(seed=35)),
    (ROCK, 0.01, 0.26, 3, 14, 12, dict(seed=39)),
    (ICE, 0.30, 0.56, 2, 12, 14, dict(seed=41, peak=0.5)),
)
TOOTH = (
    (ROCK, 0.60, 0.99, 20, 26, 28, dict(seed=51)),
    (ICE, 0.10, 0.76, 13, 24, 62, dict(seed=64, lean=0.06, peak=0.34, sides=7)),
    (ROCK, 0.01, 0.36, 3, 18, 17, dict(seed=55)),
    (ICE, 0.62, 0.92, 2, 14, 19, dict(seed=57, lean=0.2, peak=0.4)),
)
TWINS = (
    (ICE, 0.44, 0.94, 16, 23, 58, dict(seed=71, lean=0.14, peak=0.30, sides=6)),
    (ICE, 0.05, 0.52, 11, 22, 42, dict(seed=74, lean=-0.18, peak=0.36, sides=6)),
    (ROCK, 0.66, 0.99, 2, 17, 15, dict(seed=75)),
    (ROCK, 0.01, 0.24, 3, 12, 10, dict(seed=78)),
)
# A stand of pines: (across its width, how far behind its front edge, how tall
# and how wide, in px), then the stones at its foot like the blocks above.
GROVE = ((0.27, 24, 44, 36), (0.75, 22, 41, 34), (0.50, 11, 56, 46)), ((ROCK, 0.76, 0.97, 2, 11, 9, dict(seed=81)),)
PAIR = ((0.68, 22, 45, 40), (0.33, 13, 54, 43)), ((ROCK, 0.60, 0.86, 2, 13, 12, dict(seed=85)), (ROCK, 0.84, 0.98, 3, 9, 7, dict(seed=88)))
PIECES = (PILE, LEANING, TOOTH, TWINS, GROVE, PAIR)


def joined(parts):
    """One piece of cover is one thing to hide, show and draw round."""
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    parts[0].pass_index = THING
    return parts[0]


def stones(name, foot, rows):
    x, y, w, h = foot
    front, out = y + h, []
    for k, (kind, a, b, back, deep, up, how) in enumerate(rows):
        make = blocks.ice if kind == ICE else blocks.slate
        mesh = make(f"{name}-{k}", x + w * a, x + w * b, front - back - deep, front - back, up, **how)
        body = kit.stand(mesh, (0, 0, 0), index=THING)
        out.append(body)
        made = snow.cap(f"{name}-{k}-snow", [body], 0.030 if kind == ICE else 0.040, fine=0.006, level=0.62 if kind == ICE else 0.60, from_up=up * 0.5, seed=k + 3, drip=2 if kind == ICE else 0)
        out += [kit.stand(m, (0, 0, 0), index=THING) for m in made]
    return out


def piece(name, foot, what):
    x, y, w, h = foot
    trees, rows = what if isinstance(what[0][0], tuple) else ((), what)
    drift = snow.heap(f"{name}-drift", x, x + w, y + h * 0.40, y + h, 6.0, seed=len(name) + int(x))
    out = [kit.stand(drift, (0, 0, 0), index=THING)]
    for k, (share, back, up, wide) in enumerate(trees):
        out.append(kit.stand(pines.pine(k + int(x + y), up, wide, 4, 1.0, 8), tuple(float(v) for v in place(x + w * share, y + h - back, 3)), index=THING))
    return joined(out + stones(name, foot, rows))


def cover(layout):
    return [piece(f"cover-{i}", (o["x"], o["y"], o["w"], o["h"]), PIECES[i]) for i, o in enumerate(layout["cover"])]
