"""Things worn: rings and pieces laid on a sculpted form, whatever the form is."""
import numpy as np

from . import mesh, sdf
from .sdf import vec


def frame_on(P, N, up=vec(0, 0, 1)):
    """Axes of something fixed at P facing along N: (P, right, up, out)."""
    Z = N / np.linalg.norm(N)
    X = np.cross(up, Z)
    X /= np.linalg.norm(X)
    return (P, X, np.cross(Z, X), Z)


def on_front(f, x, z, lift=0.0):
    """The points of f seen at (x, z) from the front, and their normals."""
    x, z = np.atleast_1d(x), np.atleast_1d(z)
    o = np.column_stack([x, np.full(len(x), -1.2), z])
    P = sdf.march(f, o, np.tile(vec(0, 1, 0), (len(x), 1)))
    N = sdf.normals(f, P, 6e-3)
    return P + N * np.reshape(lift, (-1, 1)), N


def around(f, z_of_y, count, out, dz, centre=vec(0, 0, 0)):
    """A ring round f: rows of points `out` from its surface and `dz` up."""
    a = np.linspace(0, 2 * np.pi, count, endpoint=False)
    D = np.column_stack([np.sin(a), -np.cos(a), np.zeros(count)])
    call = lambda v: v(a) if callable(v) else np.full(count, float(v))
    rows, loc = [], []
    for k, (o, h) in enumerate(zip(out, dz)):
        h = call(h)
        z = z_of_y(0.0) + h
        for _ in range(4):
            P = sdf.march(f, np.column_stack([np.full(count, centre[0]), np.full(count, centre[1]), z]) + D * 1.2, -D)
            z = z_of_y(P[:, 1]) + h
        rows.append(P + D * call(o)[:, None])
        loc.append(np.column_stack([a, h, np.full(count, k)]))
    return np.concatenate(rows), np.concatenate(loc), len(dz), count


def rounded(w, h, r, n=4):
    """A rectangle's outline with round corners; w and h are half its size."""
    P = []
    for cx, cy, a0 in ((w - r, h - r, 0), (r - w, h - r, 90), (r - w, r - h, 180), (w - r, r - h, 270)):
        for a in np.radians(np.linspace(a0, a0 + 90, n)):
            P.append((cx + r * np.cos(a), cy + r * np.sin(a)))
    return P


def decal(name, f, c, r, lift, dome, rings=9, seg=36):
    """A lens lying on f's front: what is painted on it is drawn as pictures."""
    V, loc = [], []
    ts = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    centre, _ = on_front(f, c[0], c[1], lift + dome)
    for k in range(1, rings):
        q = (k / (rings - 1)) ** 0.8
        P, _ = on_front(f, c[0] + r[0] * q * np.cos(ts), c[1] + r[1] * q * np.sin(ts), lift + dome * (1 - q * q))
        V.append(P)
        loc.append(np.column_stack([q * np.cos(ts), q * np.sin(ts), np.zeros(seg)]))
    V, loc = np.concatenate([*V, centre]), np.concatenate([*loc, [(0, 0, 0)]])
    part = mesh.grid(name, V, rings - 1, seg, wrap_v=True, loc=loc)
    part.F += [[len(V) - 1, j, (j + 1) % seg] for j in range(seg)]
    part.F = mesh._facing(V, part.F, np.tile(vec(0, -1, 0), (len(V), 1)))
    part.N = mesh.smooth_normals(V, part.F)
    return part
