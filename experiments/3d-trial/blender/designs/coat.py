"""The hair that stands off a design's coat: the swirl on his crown, his brows. (The points on his
cheeks grow out of the head itself, in shape.py; velvet is drawn by the page, from finish.hair.)"""
import numpy as np

from kit import mesh, wear
from voltkit_b.coat import _on as on_skin

SWIRL = (  # each: the way it bends from the crown's middle, its thickness
    ("tuftA", ((-0.005, 0.0, -0.05), (-0.03, -0.01, 0.04), (-0.015, -0.015, 0.105), (0.04, -0.01, 0.14), (0.1, 0.0, 0.125)), 0.058),
    ("tuftB", ((0.035, 0.02, -0.05), (0.06, 0.02, 0.01), (0.1, 0.02, 0.045), (0.15, 0.02, 0.05)), 0.046),
    ("tuftC", ((-0.045, 0.03, -0.05), (-0.075, 0.03, 0.01), (-0.12, 0.03, 0.04), (-0.165, 0.03, 0.035)), 0.044),
)


def _lock(name, points, r):
    """A plump lock: fullest a third of the way up, drawn in to a soft round point."""
    line = mesh.smooth_line(np.array(points, float), 7, closed=False)
    t = np.linspace(0, 1, len(line))
    return wear.sweep(name, line, r * (0.72 + 0.3 * np.sin(np.pi * np.minimum(t / 0.66, 1))) * np.sqrt(1 - t**2.2) + 0.0008, 10)


def _brow(sh, name, s, z):
    """A soft little arch lying on the skin over an eye, round at both ends."""
    x, turns = sh.d.eye.x, np.sin(np.linspace(-1, 1, 15) * np.pi / 2)
    on = [on_skin(sh.head, (s * (x + 0.058 * t), -0.4, z + 0.018 * (1 - t * t) + 0.01 * t)) for t in turns]
    return wear.sweep(name, np.array([p + n * 0.012 for p, n in on]), 0.0165 * np.sqrt(np.maximum(1 - turns**2, 0)) + 0.0008, 10)


def locks(sh):
    f, h = sh.d.fur, sh.d.head
    crown = [_lock(name, np.array(points) * f.tuft + [0, 0, h.at + h.up], r * f.tuft) for name, points, r in SWIRL] if f.tuft else []
    return crown + [_brow(sh, "brow" + side, s, z) for s, side, z in zip((1, -1), "RL", f.brows)]
