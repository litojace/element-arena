"""The hair that stands off a design's coat: the swirl on his crown, the fluff on his cheeks, his
brows. (Velvet is drawn by the page, from finish.hair.)"""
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


TUFTS = 3  # round ends of the fluff on each cheek


def _fluff(sh, name, side, across=31, along=11):
    """Fluff on a cheek: the skin itself swells towards the back, all in one, and only its hem parts into soft tips."""
    k, w = sh.d.fur.cheeks, sh.d.head.wide
    V, N, loc = [], [], []
    for u in np.linspace(-1, 1, across):
        tuft = 1 - abs((u + 1) * TUFTS % 2 - 1) ** 1.6
        reach = 0.2 + 0.045 * (1 - u * u) + 0.045 * tuft
        for t in np.linspace(0, 1, along):
            z = 0.74 + u * k * (0.09 + 0.035 * t) - 0.03 * t
            p, n = on_skin(sh.head, (w * side, -0.16 + reach * t * k, z))
            swell = t**1.4 * (1 - t**7) ** 0.5 * (1 - 0.35 * (1 - tuft) * t**4) * (1 - u**4) ** 0.5
            V.append(p + n * k * 0.038 * swell)
            N.append(n)
            loc.append((t, u, 0))
    part = mesh.grid(name, np.array(V), across, along, loc=np.array(loc))
    part.F = mesh._facing(part.V, part.F, np.array(N))
    own = mesh.smooth_normals(part.V, part.F)
    risen = 0.3 * np.clip(part.loc[:, :1] * 1.6 - 0.3, 0, 1)  # lit as the cheek: its tips never flash in the shade behind
    part.N = np.array(N) * (1 - risen) + own * risen
    part.N /= np.linalg.norm(part.N, axis=1, keepdims=True)
    return part


def _brow(sh, name, s, z):
    """A soft little arch lying on the skin over an eye, round at both ends."""
    x, turns = sh.d.eye.x, np.sin(np.linspace(-1, 1, 15) * np.pi / 2)
    on = [on_skin(sh.head, (s * (x + 0.058 * t), -0.4, z + 0.018 * (1 - t * t) + 0.01 * t)) for t in turns]
    return wear.sweep(name, np.array([p + n * 0.012 for p, n in on]), 0.0165 * np.sqrt(np.maximum(1 - turns**2, 0)) + 0.0008, 10)


def locks(sh):
    f, h = sh.d.fur, sh.d.head
    crown = [_lock(name, np.array(points) * f.tuft + [0, 0, h.at + h.up], r * f.tuft) for name, points, r in SWIRL] if f.tuft else []
    fluff = [_fluff(sh, "fluff" + tag, s) for s, tag in ((1, "R"), (-1, "L"))] if f.cheeks else []
    return crown + fluff + [_brow(sh, "brow" + side, s, z) for s, side, z in zip((1, -1), "RL", f.brows)]
