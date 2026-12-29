"""Where his locks of fur grow: cheeks, crown, ears, nape, chest, elbows, tail."""
import numpy as np

from kit import fur, sdf
from kit.sdf import vec
from . import shape

GOLD, CREAM, MARK = 0, 1, 2  # what a lock is painted as; from the skin's colour to its own,
PLAIN = 3  # or, with this added, all its own


def _on(f, P):
    """The spot of f's skin nearest P, a little under it, and which way it faces."""
    P = sdf.snap(f, np.atleast_2d(np.asarray(P, float)), 6)
    N = sdf.normals(f, P, 6e-3)
    return P[0] - N[0] * 0.012, N[0]


def _lock(f, at, way, wide, thick, kind, curl=0.1, side=0.0):
    root, n = _on(f, at)
    return fur.lock(root, root + np.asarray(way, float), n, wide, thick, curl, side, kind)


def _lay(f, at, way, wide, thick, kind, lift=0.012, side=0.0):
    """A broad lock lying close along the skin, so that only its tip stands off."""
    root, n = _on(f, at)
    tip, up = _on(f, root + np.asarray(way, float))
    return fur.lock(root, tip + up * (0.012 + lift), n, wide, thick, 0.1, side, kind, soft=0.8)


def _pair(out, f, at, way, *rest, side=0.0, **more):
    for s in (1, -1):
        out.append(_lock(f, fur.mirrored(at, s), fur.mirrored(way, s), *rest, side=side * s, **more))


def on_head():
    f, out = shape.head, []
    # Cheeks: three broad locks sweeping back, gold over cream.
    _pair(out, f, (0.29, 0.0, 0.985), (0.075, 0.075, -0.055), 0.042, 0.02, GOLD, curl=0.16)
    _pair(out, f, (0.285, -0.02, 0.925), (0.1, 0.06, -0.06), 0.05, 0.024, CREAM, curl=0.18)
    _pair(out, f, (0.24, -0.045, 0.875), (0.075, 0.035, -0.075), 0.044, 0.022, CREAM, curl=0.18)
    # The crown: one swept shock of hair, all its locks blown the same way.
    for x, y, way, wide, kind in (
        (-0.045, -0.02, (-0.035, 0.05, 0.085), 0.04, GOLD), (0.05, 0.0, (0.115, 0.05, 0.06), 0.044, GOLD),
        (0.012, -0.05, (0.1, 0.03, 0.125), 0.052, MARK), (0.03, 0.03, (0.13, 0.1, 0.075), 0.05, MARK),
        (-0.015, 0.05, (0.05, 0.13, 0.085), 0.05, GOLD),
    ):
        out.append(_lock(f, (x, y, 1.31), way, wide, 0.024, kind, curl=0.26, side=-0.12))
    # Ears: down growing from their inner root, up across the bowl.
    for s in (1, -1):
        for x, up, wide in ((-0.09, 0.15, 0.03), (-0.055, 0.215, 0.036), (-0.01, 0.17, 0.034), (0.03, 0.11, 0.028)):
            a, n = _ear_spot(x * 0.75, -0.15, s)
            b, _ = _ear_spot(x * 1.35 - 0.012, -0.15 + up * 0.85, s)
            out.append(fur.lock(a, b + n * 0.03, n, wide, 0.011, 0.1, 0.0, CREAM))
    # The nape.
    for x, z, w in ((0.06, 0.93, 0.055), (-0.06, 0.93, 0.055), (0.15, 0.93, 0.05), (-0.15, 0.93, 0.05), (0.0, 0.88, 0.06), (0.1, 0.875, 0.05), (-0.1, 0.875, 0.05)):
        out.append(_lock(f, (x, 0.25, z), (x * 0.35, 0.035, -0.115), w, 0.02, MARK if x == 0 else GOLD, curl=0.16))
    return fur.gather("locksHead", out)


def _ear_spot(x, z, s):
    """A point in the bowl of an ear, given across and up it."""
    Q = np.array([[x, -0.3, z]]) + shape.EAR
    Q = sdf.rotate(Q, shape.EAR, (0, 1, 0), -shape.EAR_TILT)
    Q = sdf.rotate(Q, shape.EAR, (0, 0, 1), -shape.EAR_TURN)[0]
    D = sdf.rotate(np.array([[0, 1.0, 0]]), vec(0, 0, 0), (0, 1, 0), -shape.EAR_TILT)
    D = sdf.rotate(D, vec(0, 0, 0), (0, 0, 1), -shape.EAR_TURN)[0]
    f = lambda P: shape._ear(P, 1)
    P = sdf.march(f, Q[None], D[None], far=0.6)[0]
    m = vec(s, 1, 1)
    return (P + D * 0.004) * m, -D * m


def on_body():
    f, out = shape.body, []
    # A chest ruff spilling out from under the scarf.
    for x, z, dx, dz, w in ((0.0, 0.625, 0.0, -0.13, 0.05), (0.055, 0.635, 0.02, -0.105, 0.042), (-0.055, 0.635, -0.02, -0.105, 0.042), (0.1, 0.65, 0.03, -0.08, 0.036), (-0.1, 0.65, -0.03, -0.08, 0.036)):
        out.append(_lock(f, (x, -0.13, z), (dx, -0.018, dz), w, 0.022, CREAM, curl=0.2))
    # A wisp at each elbow, lying back along the upper arm's line.
    _pair(out, f, (0.225, 0.1, 0.645), (0.055, 0.045, -0.05), 0.032, 0.015, GOLD, curl=0.1)
    # Forearms end in a cuff of fur over the mitts, and the haunches in three broad locks swept back.
    for s in (1, -1):
        m = lambda v: fur.mirrored(v, s)
        for at, way, w in (((0.31, -0.02, 0.615), (0.055, -0.03, -0.05), 0.04), ((0.33, 0.045, 0.57), (0.05, 0.0, -0.06), 0.042)):
            out.append(_lay(f, m(at), m(way), w, 0.015, GOLD, lift=0.004))
        for at, way, w in (((0.235, 0.0, 0.37), (0.0, 0.085, -0.075), 0.05), ((0.23, 0.075, 0.42), (-0.01, 0.075, -0.09), 0.048), ((0.22, -0.02, 0.29), (-0.015, 0.08, -0.05), 0.042)):
            out.append(_lay(f, m(at), m(way), w, 0.018, GOLD))
        # The shoulder's, out from under the scarf.
        for at, way, w in (((0.13, -0.05, 0.785), (0.085, -0.02, -0.09), 0.042), ((0.135, 0.03, 0.79), (0.095, 0.01, -0.085), 0.044)):
            out.append(_lay(f, m(at), m(way), w, 0.018, GOLD))
    out += _tail()
    return fur.gather("locksBody", out)


def _tail():
    """Rows of broad soft locks round the tail, each lying towards the tip; rings by row."""
    line, out = shape.TAIL_LINE, []
    n = len(line) - 1
    rows = ((0.26, GOLD), (0.37, GOLD), (0.47, MARK), (0.56, GOLD), (0.65, MARK), (0.74, CREAM), (0.83, MARK), (0.92, CREAM))
    for row, (t, kind) in enumerate(rows):
        i = min(int(t * n), n - 1)
        at, r = line[i, :3], line[i, 3]
        d = line[min(i + 2, n), :3] - line[max(i - 2, 0), :3]
        d /= np.linalg.norm(d)
        x = np.cross(d, vec(1, 0, 0))
        x /= np.linalg.norm(x)
        y = np.cross(d, x)
        for a in (np.arange(7) + 0.5 * (row % 2)) * 2 * np.pi / 7:
            o = x * np.cos(a) + y * np.sin(a)
            long = 0.15 + 0.018 * np.sin(5 * a + row)
            out.append(fur.lock(at + o * r * 0.88, at + o * (r * 1.02 + 0.012) + d * long, o, r * 0.62, 0.02, 0.09, 0.04, kind + PLAIN, soft=1))
    return out


def brows():
    """Short dark locks over the eyes: they say what he feels."""
    out = []
    for s in (1, -1):
        a, n = _on(shape.head, fur.mirrored((0.084, -0.25, 1.156), s))
        b, _ = _on(shape.head, fur.mirrored((0.2, -0.2, 1.18), s))
        out.append(fur.lock(a + n * 0.016, b + n * 0.016, n, 0.02, 0.012, 0.1, 0.2 * s, MARK, blunt=0.42, rows=11, seg=8))
    return fur.gather("brows", out)
