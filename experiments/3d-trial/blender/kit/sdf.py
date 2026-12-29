"""Signed distance shapes, blended smoothly: the clay everything is sculpted from.

Every function takes points P (N, 3) and returns N distances, negative inside.
Axes are Blender's: x to the right, y away from the viewer, z up.
"""
import numpy as np


def vec(*v):
    return np.array(v, dtype=np.float64)


def superellipsoid(P, c, r, p=2.0):
    """An ellipsoid (p = 2) that grows boxier as p rises. First-order distance."""
    q = np.abs((P - c) / r) + 1e-9
    s = np.sum(q**p, axis=1)
    k = s ** (1 / p)
    g = np.linalg.norm(k[:, None] ** (1 - p) * q ** (p - 1) / r, axis=1)
    return (k - 1) / np.maximum(g, 1e-6)


def cone(P, a, b, ra, rb):
    """A capsule from a to b whose radius goes from ra to rb."""
    ab = b - a
    t = np.clip((P - a) @ ab / (ab @ ab), 0, 1)
    return np.linalg.norm(P - a - t[:, None] * ab, axis=1) - (ra + (rb - ra) * t)


def tube(P, path, radii, k=0.02):
    """A bent tube through the points of path."""
    d = None
    for i in range(len(path) - 1):
        e = cone(P, path[i], path[i + 1], radii[i], radii[i + 1])
        d = e if d is None else join(d, e, k)
    return d


def box(P, c, half, r=0.0):
    q = np.abs(P - c) - (np.asarray(half) - r)
    return (
        np.linalg.norm(np.maximum(q, 0), axis=1)
        + np.minimum(q.max(axis=1), 0)
        - r
    )


def cylinder(P, c, radius, half, axis=2, r=0.0):
    q = P - c
    side = np.linalg.norm(np.delete(q, axis, 1), axis=1) - radius + r
    cap = np.abs(q[:, axis]) - half + r
    return np.minimum(np.maximum(side, cap), 0) + np.hypot(np.maximum(side, 0), np.maximum(cap, 0)) - r


def join(a, b, k):
    """Smooth union: k is how wide the fillet between the two is."""
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * h * k / 6


def carve(a, b, k):
    """a with b cut out of it, with a soft edge."""
    return -join(-a, b, k)


def keep(a, b, k):
    """Smooth intersection."""
    return -join(-a, -b, k)


def rotate(P, c, axis, degrees):
    """Points turned about c the other way, so the shape itself turns by degrees."""
    t = np.radians(-degrees)
    n = np.asarray(axis, float) / np.linalg.norm(axis)
    q = P - c
    return (
        q * np.cos(t)
        + np.cross(n, q) * np.sin(t)
        + np.outer(q @ n, n) * (1 - np.cos(t))
        + c
    )


def gradient(f, P, e=1e-3):
    g = np.empty_like(P)
    for i in range(3):
        d = np.zeros(3)
        d[i] = e
        g[:, i] = (f(P + d) - f(P - d)) / (2 * e)
    return g


def normals(f, P, e=2e-3):
    g = gradient(f, P, e)
    return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


def snap(f, P, steps=4):
    """Points moved onto the surface."""
    for _ in range(steps):
        g = gradient(f, P)
        P = P - f(P)[:, None] * g / np.maximum(np.sum(g * g, axis=1, keepdims=True), 1e-6)
    return P


def march(f, origin, direction, far=3.0, steps=90):
    """Where rays from origin along direction meet the surface."""
    t = np.zeros(len(origin))
    for _ in range(steps):
        t = np.clip(t + 0.8 * f(origin + direction * t[:, None]), 0, far)
    return origin + direction * t[:, None]


def occlusion(f, P, N, reach=0.18, taps=6):
    """How open the surface is to the air round it: 1 open, 0 shut in."""
    shut = np.zeros(len(P))
    weight = 0.0
    for i in range(1, taps + 1):
        h = reach * i / taps
        w = 0.75**i
        shut += w * np.clip((h - f(P + N * h)) / h, 0, 1)
        weight += w
    return np.clip(1 - shut / weight, 0, 1)


def bend(f, P, e=0.012):
    """Curvature: above zero on ridges, below in grooves."""
    s = -6 * f(P)
    for i in range(3):
        d = np.zeros(3)
        d[i] = e
        s = s + f(P + d) + f(P - d)
    return s / e
