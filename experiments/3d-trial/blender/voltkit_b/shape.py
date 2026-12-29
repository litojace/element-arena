"""Voltkit, version B: a real little glider that could run, leap and glide.

Sculpted slim; proportions.py makes him just over two heads tall. Here: skull, muzzle, neck, chest, waist, haunches, hocks. His own
design in 3D, not the 2D drawing turned solid. z up, front towards minus y.
"""
import numpy as np

from kit import mesh, sdf
from kit.sdf import vec

# ── his joints, right side ──
SHOULDER = vec(0.145, 0.02, 0.7)
ELBOW = vec(0.262, 0.05, 0.6)
WRIST = vec(0.352, -0.025, 0.512)
HIP = vec(0.1, 0.035, 0.42)
KNEE = vec(0.158, -0.08, 0.27)
HOCK = vec(0.152, 0.092, 0.142)
BALL = vec(0.16, -0.075, 0.05)
NECK, HEAD = vec(0, 0.02, 0.775), vec(0, 0.02, 0.85)
TAIL = np.array([
    (0.0, 0.12, 0.41), (0.03, 0.27, 0.33), (0.09, 0.43, 0.33), (0.15, 0.54, 0.45),
    (0.17, 0.56, 0.63), (0.14, 0.52, 0.8), (0.12, 0.49, 0.93),
])
TAIL_R = np.array([0.05, 0.062, 0.088, 0.112, 0.116, 0.094, 0.05])
TAIL_LINE = mesh.smooth_line(np.column_stack([TAIL, TAIL_R]), 5, closed=False)
CREASES = (-0.025, 0.025)  # across a mitt

# ── his face ──
EYE, EYE_R = (0.161, 1.008), (0.113, 0.129)
MOUTH, MOUTH_R = (0.0, 0.87), (0.088, 0.064)
NOSE = (0.0, 0.949)
GOGGLE = (0.122, 1.243)
EAR = vec(0.276, 0.055, 1.335)
EAR_R = vec(0.19, 0.044, 0.202)
EAR_TILT, EAR_TURN = 34, 24


def flip(v):
    return np.asarray(v, float) * vec(-1, 1, 1)


def ear_frame(P, s):
    """Points as the right ear sees them: x across it, y through it, z up it; its middle at 0."""
    Q = P * vec(s, 1, 1) if s < 0 else P
    Q = sdf.rotate(Q, EAR, (0, 0, 1), EAR_TURN)
    return sdf.rotate(Q, EAR, (0, 1, 0), EAR_TILT) - EAR


def ear_width(up):
    """How wide an ear is at a height, -1 its root to 1 its tip: widest above its middle, drawn in to the root."""
    return 1 - 0.3 * np.clip(-up, 0, 1) ** 1.4 - 0.08 * np.clip(up, 0, 1) ** 2


def _ear(P, s):
    """Thin cartilage: a cupped leaf, its rim curling forward, narrow where it joins the head."""
    Q = ear_frame(P, s)
    Q = np.column_stack([Q[:, 0] / ear_width(Q[:, 2] / EAR_R[2]), Q[:, 1], Q[:, 2]])
    d = sdf.superellipsoid(Q, vec(0, 0, 0), EAR_R, 2.15)
    dish = sdf.superellipsoid(Q, vec(0, -0.09, -0.012), vec(0.159, 0.112, 0.171))
    d = sdf.carve(d, dish, 0.022)
    return d


def skull(P):
    d = sdf.superellipsoid(P, vec(0, 0.025, 1.045), vec(0.308, 0.284, 0.262), 2.1)
    for s in (1, -1):  # cheeks, widest under the eyes
        d = sdf.join(d, sdf.superellipsoid(P, vec(0.156 * s, -0.082, 0.94), vec(0.145, 0.166, 0.108)), 0.09)
    return d


def face_form(P):
    """The head without its ears."""
    d = skull(P)
    # The muzzle: a bridge running down from between the eyes, two soft pads, a chin.
    d = sdf.join(d, sdf.cone(P, vec(0, -0.19, 1.01), vec(0, -0.305, 0.94), 0.054, 0.042), 0.07)
    for s in (1, -1):
        d = sdf.join(d, sdf.superellipsoid(P, vec(0.031 * s, -0.272, 0.905), vec(0.05, 0.078, 0.043)), 0.035)
        # Sockets, so the eyes sit in the skull and not on it.
        d = sdf.carve(d, sdf.superellipsoid(P, vec(0.168 * s, -0.39, 1.015), vec(0.1, 0.14, 0.12)), 0.07)
    return sdf.join(d, sdf.superellipsoid(P, vec(0, -0.235, 0.866), vec(0.052, 0.08, 0.04)), 0.035)


def head(P):
    d = face_form(P)
    for s in (1, -1):
        d = sdf.join(d, _ear(P, s), 0.06)
    return d


def ear(s, around=56):
    """An ear as an even sheet: out over the bowl, round the rim, in over the back.
    A sculpted mesh leaves corners on an edge this thin."""
    a = np.linspace(0, 2 * np.pi, around, endpoint=False)
    front, back = np.linspace(0.02, 0.97, 9), np.linspace(0.97, 0.02, 7)
    rows = [(r, -1) for r in front] + [(1.0, z) for z in (-0.4, 0.4)] + [(r, 1) for r in back]
    f = lambda Q: _ear(_ear_out(Q, s), s)
    rings = []
    for r, side in rows:
        w = ear_width(r * np.sin(a))
        Q = np.column_stack([EAR_R[0] * r * np.cos(a) * w, np.full(around, 0.0), EAR_R[2] * r * np.sin(a)])
        if abs(side) == 1:  # straight on to the bowl or the back
            Q[:, 1] = 0.2 * side
            Q = sdf.march(f, Q, np.tile(vec(0, -side, 0), (around, 1)), far=0.4)
        else:
            Q[:, 1] = EAR_R[1] * 0.3 * side
            Q = sdf.snap(f, Q, 6)
        rings.append(_ear_out(Q, s))
    V = np.concatenate(rings)
    # Where it nears the skull it follows the soft join, then dives under.
    near = (skull(V) < 0.07) & (skull(V) > -0.004)
    V[near] = sdf.snap(head, V[near], 5)
    p = mesh.grid("ear" + ("R" if s > 0 else "L"), V, len(rows), around, wrap_v=True)
    p.F += [list(range(around)), list(range(len(V) - around, len(V)))]  # the two middles
    p.N = sdf.normals(head, V)
    under = skull(V) <= -0.004
    p.N[under] = sdf.normals(lambda P: _ear(P, s), V[under])
    p.F = mesh._facing(V, p.F, p.N)
    p.shape = head
    return p


def _ear_out(Q, s):
    """From the ear's own axes back to his."""
    P = sdf.rotate(Q + EAR, EAR, (0, 1, 0), -EAR_TILT)
    return sdf.rotate(P, EAR, (0, 0, 1), -EAR_TURN) * vec(s, 1, 1)


def torso(P):
    d = sdf.superellipsoid(P, vec(0, 0.012, 0.652), vec(0.158, 0.138, 0.125), 2.1)
    d = sdf.join(d, sdf.superellipsoid(P, vec(0, -0.008, 0.52), vec(0.146, 0.138, 0.13)), 0.09)
    d = sdf.join(d, sdf.superellipsoid(P, vec(0, 0.035, 0.425), vec(0.15, 0.135, 0.1)), 0.09)
    return sdf.join(d, sdf.cone(P, vec(0, 0.03, 0.74), vec(0, 0.02, 0.88), 0.1, 0.09), 0.06)


def arm(P):
    d = sdf.cone(P, SHOULDER, ELBOW, 0.066, 0.056)
    d = sdf.join(d, sdf.cone(P, ELBOW, WRIST, 0.057, 0.06), 0.025)
    along = (WRIST - ELBOW) / np.linalg.norm(WRIST - ELBOW)
    c = WRIST + along * 0.045
    d = sdf.join(d, sdf.superellipsoid(P, c, vec(0.077, 0.088, 0.078), 2.2), 0.03)
    # Two short creases between the mitt's soft toes, over its end.
    up = np.cross(along, vec(0, 1, 0))
    for off in CREASES:
        end = c + along * 0.082 + vec(0, off, 0)
        d = sdf.carve(d, sdf.cone(P, end + up * 0.03, end - up * 0.045, 0.006, 0.006), 0.012)
    return d


def leg(P):
    d = sdf.superellipsoid(P, vec(0.124, 0.03, 0.362), vec(0.112, 0.152, 0.138), 2.1)
    d = sdf.join(d, sdf.cone(P, vec(0.13, -0.02, 0.33), KNEE, 0.096, 0.062), 0.07)
    d = sdf.join(d, sdf.cone(P, KNEE, HOCK, 0.06, 0.045), 0.035)
    d = sdf.join(d, sdf.cone(P, HOCK, BALL + vec(0, 0.03, 0.005), 0.042, 0.055), 0.03)
    paw = sdf.superellipsoid(P, BALL + vec(0, -0.02, 0.0), vec(0.088, 0.118, 0.06), 2.3)
    for off in (-0.027, 0.027):
        a = BALL + vec(off, -0.135, 0.045)
        paw = sdf.carve(paw, sdf.cone(P, a, a + vec(0, 0.05, 0.02), 0.007, 0.004), 0.013)
    return sdf.keep(sdf.join(d, paw, 0.03), -P[:, 2] + 0.001, 0.02)


def body(P):
    d = torso(P)
    Q = np.column_stack([np.abs(P[:, 0]), P[:, 1], P[:, 2]])
    d = sdf.join(d, leg(Q), 0.045)
    d = sdf.join(d, arm(Q), 0.05)
    return sdf.join(d, sdf.tube(P, TAIL_LINE[:, :3], TAIL_LINE[:, 3], 0.03), 0.06)
