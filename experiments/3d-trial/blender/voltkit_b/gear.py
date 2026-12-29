"""What he wears: leather and brass goggles, a wound scarf, gliding membranes, the tail's orb."""
import numpy as np

from kit import mesh, sdf, wear
from kit.sdf import vec
from . import shape


def goggles():
    parts = []
    pad = [(0.074, -0.03), (0.1, -0.024), (0.106, -0.008), (0.1, 0.006), (0.084, 0.01)]
    rim = [(0.084, -0.006), (0.093, 0.0), (0.094, 0.018), (0.088, 0.028), (0.078, 0.031), (0.07, 0.026), (0.067, 0.014)]
    glass = [(0.069, 0.013), (0.062, 0.02), (0.046, 0.028), (0.026, 0.033), (0.002, 0.035)]
    for s, tag in ((1, "R"), (-1, "L")):
        P, N = wear.on_front(shape.skull, shape.GOGGLE[0] * s, shape.GOGGLE[1], 0.02)
        fr = wear.frame_on(P[0], N[0] * vec(0.75, 1, 0.8))
        parts += [mesh.lathe("pad" + tag, pad, 28, fr), mesh.lathe("rim" + tag, rim, 28, fr), mesh.lathe("glass" + tag, glass, 28, fr, cap=True)]
        # Three little screws in the brass.
        for a in np.radians([40, 160, 280]):
            o = fr[0] + (fr[1] * np.cos(a) + fr[2] * np.sin(a)) * 0.083 + fr[3] * 0.028
            parts.append(mesh.lathe(f"screw{tag}{int(np.degrees(a))}", [(0.0075, 0), (0.0065, 0.004), (0.001, 0.0055)], 8, (o, *fr[1:])))
    x = np.linspace(-0.045, 0.045, 5)
    P, N = wear.on_front(shape.skull, x, np.full(5, shape.GOGGLE[1]), 0.034)
    ring = [(np.cos(a), np.sin(a)) for a in np.linspace(0, 2 * np.pi, 8, endpoint=False)]
    V = np.concatenate([[p + 0.013 * (vec(0, 0, 1) * c + n * d) for c, d in ring] for p, n in zip(P, N)])
    return parts + [mesh.grid("bridge", V, 5, 8, wrap_v=True)]


def strap():
    out = [-0.01, 0.008, 0.013, 0.0135, 0.013, 0.008, -0.01]
    dz = [-0.032, -0.031, -0.022, 0.0, 0.022, 0.031, 0.032]
    V, loc, r, c = wear.around(shape.skull, lambda y: 1.172 - 0.24 * y, 64, out, dz)
    y = sdf.march(shape.skull, np.array([[0, 1.2, 1.107]]), np.array([[0, -1.0, 0]]))[0]
    fr = wear.frame_on(y + vec(0, 0.012, 0), vec(0, 1, 0.1))
    return [
        mesh.grid("strap", V, r, c, wrap_v=True, loc=loc),
        mesh.slab("buckle", wear.rounded(0.062, 0.046, 0.014), fr, 0.034, 0.008),
        mesh.slab("buckleGem", wear.rounded(0.032, 0.019, 0.007), (fr[0] + fr[3] * 0.015, *fr[1:]), 0.014, 0.004),
    ]


def _neck(P):
    return sdf.join(shape.torso(P), sdf.cone(P, shape.NECK, shape.HEAD, 0.1, 0.1), 0.04)


def scarf():
    """Two turns of soft woven cloth, a point of it down the chest, two long tails behind."""
    parts = []
    for k, (z, tilt, fat, turn) in enumerate(((0.768, 0.10, 0.048, 0.4), (0.806, -0.05, 0.043, 2.2))):
        # The folds run round the neck at a slant, deeper where the cloth is gathered.
        fold = lambda a, q=0.0, turn=turn: 0.0085 * np.sin(4 * a + turn + q) + 0.0045 * np.sin(9 * a + 2 * q)
        out = [0.0, fat * 0.8, lambda a: fat + fold(a), lambda a: fat * 1.12 + fold(a, 0.9), lambda a: fat + fold(a, 1.8), fat * 0.72, 0.0]
        dz = [0.034, 0.036, lambda a: 0.022 + 0.004 * np.sin(3 * a), lambda a: 0.004 * np.sin(3 * a + 1), lambda a: -0.022 + 0.004 * np.sin(3 * a + 2), -0.036, -0.034]
        V, loc, r, c = wear.around(_neck, lambda y, z=z, tilt=tilt: z + tilt * y, 56, out, dz)
        parts.append(mesh.grid(f"collar{k}", V, r, c, wrap_v=True, loc=loc, flip=True))
    parts.append(_point())
    parts += [_streamer("streamerR", 0.035, 0.36, 0.0), _streamer("streamerL", -0.03, 0.29, 1.4)]
    bolt = [(103, 123), (95.6, 132), (99.4, 132), (97, 140), (104.8, 130), (101, 130)]
    pts = [((x - 100) * 0.0072, (131.5 - y) * 0.0072) for x, y in bolt]
    o = sdf.march(shape.torso, np.array([[0, -1.2, 0.7]]), np.array([[0, 1.0, 0]]))[0]
    return parts + [mesh.slab("bolt", pts, wear.frame_on(o + vec(0, -0.044, 0), vec(0, -1, 0.12)), 0.022, 0.006, rings=3)]


def _cloth(name, at, rows, cols, thick=0.007):
    """A strip of cloth given its middle surface at(u, t) -> point; both faces and the hem."""
    M = np.array([[at(u, t) for u in np.linspace(-1, 1, cols)] for t in np.linspace(0, 1, rows)])
    p = mesh.grid(name, M.reshape(-1, 3), rows, cols)
    V = np.concatenate([p.V + p.N * thick, p.V - p.N * thick])
    n = rows * cols
    F = p.F + [[i + n for i in q[::-1]] for q in p.F]
    rim = [*range(cols), *[(i + 1) * cols - 1 for i in range(1, rows)], *[(rows - 1) * cols + j for j in range(cols - 2, -1, -1)], *[i * cols for i in range(rows - 2, 0, -1)]]
    side = [[a, b, b + n, a + n] for a, b in zip(rim, rim[1:] + rim[:1])]
    out = V[np.array(rim)] - V.mean(axis=0)
    q = side[0]
    if np.cross(V[q[1]] - V[q[0]], V[q[2]] - V[q[0]]) @ out[0] < 0:
        side = [q[::-1] for q in side]
    F += side
    g = [(u, t, k) for k in (0, 1) for t in np.linspace(0, 1, rows) for u in np.linspace(-1, 1, cols)]
    return mesh.Part(name, V, F, mesh.smooth_normals(V, F), np.array(g))


def _bib(P):
    """What the scarf's point lies on: the chest, filled out to the throat so its corners have something under them."""
    return sdf.join(shape.torso(P), sdf.superellipsoid(P, vec(0, 0.02, 0.76), vec(0.17, 0.125, 0.09)), 0.04)


def _point():
    def at(u, t):
        x, z = u * 0.13 * (1 - t) ** 0.8, 0.778 - 0.165 * t - 0.03 * t * (1 - abs(u))
        p = sdf.march(_bib, np.array([[x, -1.2, z]]), np.array([[0, 1.0, 0]]))[0]
        return p + vec(0, -1, 0) * (0.022 + 0.014 * (1 - t) + 0.007 * np.sin(u * 5 + t * 4) * (1 - t))

    return _cloth("kerchief", at, 9, 11)


def _streamer(name, x0, long, phase):
    s = 1 if x0 > 0 else -1

    def at(u, t):
        wide = 0.036 + 0.026 * t
        ripple = 0.018 * np.sin(5.5 * t + phase + u * 0.9) * t**0.5
        notch = 0.028 * abs(u) * (t > 0.99)
        y = 0.18 + 0.16 * t + 0.07 * t * t + ripple
        return vec(x0 + s * (0.05 * t + 0.02 * np.sin(4 * t + phase)) + u * wide, y, 0.79 - long * t + 0.05 * t * t - notch)

    return _cloth(name, at, 13, 5, 0.006)


# A membrane: ribs fan from the shoulder blade, thin skin sagging between them.
RIBS = ((58, 0.27), (22, 0.42), (-10, 0.5), (-40, 0.46), (-70, 0.33))
WING_AT = vec(0.085, 0.142, 0.7)


def _wing_frame(s):
    a = np.radians(30)
    X = vec(np.cos(a) * s, np.sin(a), 0)
    Y = vec(0, -0.12, 1) / np.linalg.norm([0, 0.12, 1])
    return WING_AT * vec(s, 1, 1), X, Y, np.cross(X, Y) * s


def _wing_spot(k, q, s):
    """k 0..4 across the ribs, q 0..1 out along them."""
    i = min(int(k), len(RIBS) - 2)
    f = k - i
    a = np.radians(RIBS[i][0] * (1 - f) + RIBS[i + 1][0] * f)
    r = RIBS[i][1] * (1 - f) + RIBS[i + 1][1] * f
    r *= 1 - 0.2 * np.sin(np.pi * f) * q**2  # the scalloped hem
    o, X, Y, Z = _wing_frame(s)
    u, v = r * q * np.cos(a), r * q * np.sin(a)
    sag = 0.05 * np.sin(np.pi * f) * q - 0.5 * u * u
    return o + X * u + Y * v - Z * sag, (u, v)


def wings():
    parts = []
    for s, tag in ((1, "R"), (-1, "L")):
        ks, qs = np.linspace(0, 4, 21), np.linspace(0.06, 1, 8)
        spots = [[_wing_spot(k, q, s) for k in ks] for q in qs]
        V = np.array([p for row in spots for p, _ in row])
        p = mesh.grid("membrane" + tag, V, len(qs), len(ks))
        n = len(V)
        V2 = np.concatenate([V + p.N * 0.0025, V - p.N * 0.0025])
        F = p.F + [[i + n for i in q[::-1]] for q in p.F]
        loc = np.array([(k, q, side) for side in (0, 1) for q in qs for k in ks])
        parts.append(mesh.Part("membrane" + tag, V2, F, np.concatenate([p.N, -p.N]), loc))
        for i in range(5):
            line = np.array([_wing_spot(i, q, s)[0] for q in np.linspace(0, 1.03, 7)])
            parts.append(_rib(f"rib{tag}{i}", line, 0.0125))
    return parts


def _rib(name, line, r):
    """A finger of the wing: a thin tapering rod."""
    V, loc = [], []
    for i, p in enumerate(line):
        d = line[min(i + 1, len(line) - 1)] - line[max(i - 1, 0)]
        d /= np.linalg.norm(d)
        x = np.cross(d, vec(0.2, 1, 0.1))
        x /= np.linalg.norm(x)
        y, t = np.cross(d, x), i / (len(line) - 1)
        k = r * (1 - 0.6 * t) * (1 if t < 1 else 0.15)
        for a in np.linspace(0, 2 * np.pi, 6, endpoint=False):
            V.append(p + (x * np.cos(a) + y * np.sin(a)) * k)
            loc.append((t, a, 0))
    p = mesh.grid(name, np.array(V), len(line), 6, wrap_v=True, loc=np.array(loc))
    mid = np.repeat(np.array(line), 6, axis=0)
    p.F = mesh._facing(p.V, p.F, p.V - mid + 1e-6)
    p.N = mesh.smooth_normals(p.V, p.F)
    return p


def tail_tip():
    d = shape.TAIL[-1] - shape.TAIL[-2]
    d /= np.linalg.norm(d)
    fr = wear.frame_on(shape.TAIL[-1] + d * 0.055, d, vec(0, 1, 0.1))
    cap = [(0.036, -0.03), (0.05, -0.024), (0.053, -0.008), (0.05, 0.01), (0.045, 0.018), (0.03, 0.021)]
    a = np.linspace(np.radians(-58), np.radians(90), 11)
    orb = [(0.062 * np.cos(t) + 1e-4, 0.062 * np.sin(t) + 0.064) for t in a]
    return [mesh.lathe("cap", cap, 20, fr), mesh.lathe("orb", orb, 22, fr)]


def nose():
    P, N = wear.on_front(shape.head, 0.0, shape.NOSE[1])
    a = np.linspace(np.radians(-40), np.radians(90), 9)
    # Wider above than below, like a real one.
    prof = [(0.037 * np.cos(t) + 1e-4, 0.03 * np.sin(t)) for t in a]
    p = mesh.lathe("nose", prof, 20, wear.frame_on(P[0] - N[0] * 0.002, N[0] * vec(1, 1, 0.45)), squash=(1, 0.74))
    low = np.clip((P[0, 2] - p.V[:, 2]) / 0.028, 0, 1)
    p.V[:, 0] *= 1 - 0.45 * low
    p.N = mesh.smooth_normals(p.V, p.F)
    return p


def face():
    f = shape.head
    return [
        wear.decal("eyeR", f, shape.EYE, shape.EYE_R, 0.003, 0.012),
        wear.decal("eyeL", f, shape.flip((*shape.EYE, 0))[:2], shape.EYE_R, 0.003, 0.012),
        wear.decal("mouth", f, shape.MOUTH, shape.MOUTH_R, 0.003, 0.0),
    ]


def parts():
    return goggles() + strap() + scarf() + wings() + tail_tip() + [nose()]
