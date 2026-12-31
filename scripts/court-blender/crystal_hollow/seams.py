"""Thin seams of crystal that shine in the rock's broken faces: in the back
ledge's, over the fighters' heads, and in the front edge's, under their feet."""
import courtkit  # noqa: F401
import bpy
import kit
import numpy as np
from kinds import FIRE

from game_view import DOWN, UP

from . import palette as P

HUES = P.TEAL.light, P.BLUE.light, P.TEAL.light, P.AMBER.light
# Where they run: the rows of the picture between which they start, their
# seed, and how far across the rock goes there.
BANDS = ((-22, 4, 17, (-760, 2360)), (950, 966, 18, (-10, 1450)))


def seen_at(x, y):
    """The point of the scene that the picture shows at (x, y) px, drawn a
    little nearer to us, or None."""
    way = np.array([0.0, UP, -DOWN]) / np.hypot(UP, DOWN)
    high = 12.0
    start = np.array([x / 100, -(y + high * UP) / DOWN, high])
    hit, at, *_ = bpy.context.scene.ray_cast(bpy.context.evaluated_depsgraph_get(), start.tolist(), way.tolist())
    return np.array(at) - way * 0.015 if hit else None


def vein(shape, hue, path, thick):
    shape.use(kit.hue(hue, worn=0, mottle=0, vary=0, glow=1.2)).tube([p.tolist() for p in path], np.asarray(thick).tolist(), 5)


def seams():
    shapes = {hue: kit.Shape(f"seams-{hue[1:]}") for hue in set(HUES)}
    for top, bottom, seed, (left, right) in BANDS:
        r = np.random.default_rng(seed)
        x, k = float(left), 0
        while x < right:
            long, y, slope = float(r.uniform(46, 150)), float(r.uniform(top, bottom)), float(r.uniform(-0.08, 0.08))
            bends = np.cumsum(r.uniform(-1.7, 1.7, 60))
            path = [seen_at(x + 7 * n, y + slope * 7 * n + bends[n]) for n in range(int(long / 7))]
            path = [p for p in path if p is not None]
            if len(path) > 3:
                ends = np.sin(np.linspace(0.08, np.pi - 0.08, len(path)))
                vein(shapes[HUES[k % 4]], HUES[k % 4], path, 0.002 + 0.0085 * ends * r.uniform(0.5, 1.1, len(path)))
                # A hair of it runs off into the rock.
                n = int(r.integers(1, len(path) - 1))
                way = float(r.choice((-1, 1)))
                spur = [seen_at(path[n][0] * 100 + 6 * m, y + slope * 7 * n + bends[n] + way * 2.0 * m) for m in range(5)]
                spur = [p for p in spur if p is not None]
                if len(spur) > 2:
                    vein(shapes[HUES[k % 4]], HUES[k % 4], spur, np.linspace(0.006, 0.0015, len(spur)))
            x, k = x + long + float(r.uniform(30, 130)), k + 1
    for s in shapes.values():
        kit.stand(s.mesh(), (0, 0, 0), index=FIRE)
