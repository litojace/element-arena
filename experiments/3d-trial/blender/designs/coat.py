"""The hair that stands off a design's coat, each lock a small sculpture of its own: the swirl on
his crown, the points on his cheeks, his brows. (Velvet is drawn by the page, from finish.hair.)"""
import numpy as np

from kit import mesh, sdf
from kit.sdf import vec
from voltkit_b.coat import _on as on_skin

SWIRL = (  # each: the way it bends from the crown's middle, its thickness
    ("tuftA", ((0.0, 0.0, -0.05), (-0.012, -0.01, 0.055), (0.012, -0.015, 0.125), (0.075, -0.01, 0.16), (0.14, 0.0, 0.135)), 0.046),
    ("tuftB", ((0.03, 0.02, -0.05), (0.055, 0.02, 0.03), (0.105, 0.02, 0.065), (0.165, 0.02, 0.055)), 0.038),
    ("tuftC", ((-0.02, 0.03, -0.05), (-0.05, 0.03, 0.035), (-0.1, 0.03, 0.075), (-0.16, 0.03, 0.07)), 0.038),
)
CHEEK = (  # each: height, how far it stands out, how far it hangs, thickness
    ("tuftGold", 0.81, 0.075, 0.03, 0.078),
    ("tuftCream", 0.735, 0.05, 0.055, 0.072),
)


def _lock(points, r):
    """A tapering lock along points."""
    line = mesh.smooth_line(np.array(points, float), 5, closed=False)
    fat = r * (1 - np.linspace(0, 1, len(line)) ** 1.25) + 0.004
    return lambda P: sdf.tube(P, line, fat, 0.015)


def _brow(sh, s, z):
    """A soft little stroke lying on the skin over an eye, thickest in the middle."""
    x = sh.d.eye.x
    line = [on_skin(sh.head, (s * (x + dx), -0.4, z + 0.016 * (1 - (dx / 0.055) ** 2) + 0.01 * dx / 0.055)) for dx in np.linspace(-0.055, 0.055, 7)]
    line = np.array([p + n * 0.016 for p, n in line])
    t = np.linspace(-1, 1, len(line))
    return lambda P: sdf.tube(P, line, 0.006 + 0.011 * np.sqrt(1 - t * t), 0.01)


def locks(sh):
    """{part's name: distance shape} of every lock."""
    f, h, out = sh.d.fur, sh.d.head, {}
    if f.tuft:
        for name, points, r in SWIRL:
            out[name] = _lock(np.array(points) * f.tuft + [0, 0, h.at + h.up], r * f.tuft)
    for s, side in ((1, "R"), (-1, "L")) if f.cheeks else ():
        for name, z, far, drop, r in CHEEK:
            w, k = h.wide, f.cheeks
            line = [(w * 0.78, -0.12, z + 0.015), (w * 0.93, -0.06, z + 0.005), (w + far * 0.55 * k, 0.01, z - drop * 0.4), (w + far * k, 0.1, z - drop)]
            out[name + side] = _lock(np.array(line) * vec(s, 1, 1), r * k)
    for s, side, z in zip((1, -1), "RL", f.brows):
        out["brow" + side] = _brow(sh, s, z)
    return out


# Where to look for each kind of lock (x, y and z from .. to), its faces and voxel.
ROOM = {
    "tuftG": ((-0.75, -0.2, 0.55), (0.75, 0.2, 1.0)),
    "tuftCream": ((-0.75, -0.2, 0.55), (0.75, 0.2, 1.0)),
    "tuft": ((-0.32, -0.12, 1.2), (0.32, 0.18, 1.62)),
    "brow": ((-0.4, -0.6, 0.95), (0.4, -0.2, 1.2)),
}


def sculpted(sh):
    parts = []
    for name, shape in locks(sh).items():
        lo, hi = next(room for start, room in ROOM.items() if name.startswith(start))
        parts.append(mesh.sculpt(name, shape, lo, hi, 220 if name.startswith("brow") else 560, 0.0055))
    return parts
