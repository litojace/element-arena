"""Fur as an illustrator draws it: single tapered locks, each a small closed mesh
growing out of the skin. Their silhouette stays crisp where sculpted fur would melt."""
import numpy as np

from . import mesh
from .sdf import vec


def lock(root, tip, normal, wide, thick, curl=0.0, side=0.0, kind=0, soft=0.0, blunt=0.72, rows=6, seg=6):
    """One lock from root to tip, lying along a surface that faces normal.

    curl lifts its middle off the skin (parts of its length), side swings it sideways.
    soft (0..1) lights it more with the skin than by its own form.
    blunt is how wide it already is where it starts.
    loc of a vertex: (how far along 0..1, across -1..1, kind).
    """
    root, tip = np.asarray(root, float), np.asarray(tip, float)
    along = tip - root
    long = np.linalg.norm(along)
    n = np.asarray(normal, float)
    n = n - along * (n @ along) / long**2
    n /= np.linalg.norm(n)
    across = np.cross(along / long, n)
    mid = (root + tip) / 2 + n * curl * long + across * side * long
    V, loc = [], []
    for i in range(rows):
        t = i / (rows - 1)
        at = root * (1 - t) ** 2 + 2 * mid * t * (1 - t) + tip * t * t
        d = 2 * (1 - t) * (mid - root) + 2 * t * (tip - mid)
        d /= np.linalg.norm(d)
        up = n - d * (n @ d)
        up /= np.linalg.norm(up)
        x = np.cross(d, up)
        # Full a third of the way along, then a long even taper to a point.
        k = (blunt + (1 - blunt) * np.sin(np.pi * min(1, t / 0.55))) * (1 - t**1.7) if t < 1 else 0.02
        for a in np.linspace(0, 2 * np.pi, seg, endpoint=False):
            V.append(at + x * np.cos(a) * wide * k + up * np.sin(a) * thick * k)
            loc.append((t, np.cos(a), kind))
    V = np.array(V)
    p = mesh.grid("lock", V, rows, seg, wrap_v=True, loc=np.array(loc))
    out = V - np.repeat(V.reshape(rows, seg, 3).mean(axis=1), seg, axis=0)
    out[-seg:] = n
    p.F = mesh._facing(V, p.F, out)
    p.N = mesh.smooth_normals(V, p.F)
    # Lit with the skin it grows from, so a row of locks shades as one form.
    t = p.loc[:, :1]
    p.N = p.N * (0.45 + 0.4 * t) * (1 - 0.65 * soft) + n * (0.75 - 0.45 * t + 0.5 * soft)
    p.N /= np.linalg.norm(p.N, axis=1, keepdims=True)
    return p


def gather(name, locks):
    """Many locks as one part; data["root"] keeps where each vertex's lock starts."""
    V = np.concatenate([p.V for p in locks])
    F, at, roots = [], 0, []
    for p in locks:
        F += [[i + at for i in q] for q in p.F]
        at += len(p.V)
        roots.append(np.tile(p.V[:6].mean(axis=0), (len(p.V), 1)))
    part = mesh.Part(name, V, F, np.concatenate([p.N for p in locks]), np.concatenate([p.loc for p in locks]))
    part.data["root"] = np.concatenate(roots)
    return part


def both(make):
    """A lock and its mirror image: make(side) for side 1 and -1."""
    return [make(1), make(-1)]


def mirrored(v, s):
    return np.asarray(v, float) * vec(s, 1, 1)
