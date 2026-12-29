"""Voltkit's body, sculpted from the game's own front, side and back pictures.

One unit is 100 px of the game's 200 px drawing; he stands 1.54 units tall.
`px(x, y)` turns a point of the front drawing into (across, up).
"""
import numpy as np

from kit import mesh, sdf
from kit.sdf import vec


def px(x, y):
    return (x - 100) / 100, (175.8 - y) / 100


# ── where things are ──
EYE = (0.2457, 0.8725)
EYE_R = (0.1474, 0.1668)
MOUTH = (0.0, 0.655)
MOUTH_R = (0.105, 0.084)
GOGGLE = (0.187, 1.172)
EAR = vec(0.462, 0.03, 1.29)
EAR_R = vec(0.232, 0.092, 0.24)
EAR_TURN = 16
SHOULDER = vec(0.165, 0.01, 0.455)
ARM_DOWN = np.radians(38)
ELBOW = SHOULDER + 0.14 * vec(np.cos(ARM_DOWN), 0, -np.sin(ARM_DOWN))
WRIST = SHOULDER + 0.29 * vec(np.cos(ARM_DOWN), 0, -np.sin(ARM_DOWN))
HIP = vec(0.135, 0.0, 0.2)
FOOT = vec(0.145, -0.03, 0.075)
TAIL = np.array(
    [
        (0.02, 0.15, 0.17),
        (0.13, 0.31, 0.13),
        (0.29, 0.41, 0.17),
        (0.42, 0.45, 0.31),
        (0.46, 0.45, 0.49),
        (0.42, 0.43, 0.67),
    ]
)
TAIL_R = np.array([0.1, 0.108, 0.112, 0.102, 0.084, 0.06])
TAIL_LINE = mesh.smooth_line(np.column_stack([TAIL, TAIL_R]), 4, closed=False)


def flip(v):
    return v * vec(-1, 1, 1)


def _ear(P, side):
    c = EAR if side > 0 else flip(EAR)
    Q = sdf.rotate(P, c, (0, 0, 1), EAR_TURN * side)
    disc = sdf.superellipsoid(Q, c, EAR_R, 2.2)
    dish = sdf.superellipsoid(Q, c + vec(0, -0.135, -0.01), vec(0.18, 0.115, 0.187), 2.0)
    return sdf.carve(disc, dish, 0.045)


def skull(P):
    """The head without ears or muzzle: a touch taller above its middle than below."""
    t = np.clip((P[:, 2] - 0.7) / 0.4, 0, 1)
    half = 0.388 + 0.04 * t * t * (3 - 2 * t)
    r = np.column_stack([np.full(len(P), 0.5), np.full(len(P), 0.455), half])
    return sdf.superellipsoid(P, vec(0, 0, 0.9), r, 2.2)


def head(P):
    d = skull(P)
    for s in (1, -1):  # full cheeks
        d = sdf.join(d, sdf.superellipsoid(P, vec(0.235 * s, -0.2, 0.745), vec(0.19, 0.21, 0.155)), 0.1)
    d = sdf.join(d, sdf.superellipsoid(P, vec(0, -0.37, 0.712), vec(0.19, 0.115, 0.125)), 0.12)
    for s in (1, -1):
        d = sdf.join(d, _ear(P, s), 0.05)
    return d


def torso(P):
    d = sdf.superellipsoid(P, vec(0, 0.005, 0.295), vec(0.262, 0.222, 0.225), 2.2)
    return sdf.join(d, sdf.superellipsoid(P, vec(0, 0.01, 0.46), vec(0.185, 0.155, 0.13)), 0.13)


def _limbs(P, s):
    m = vec(s, 1, 1)
    arm = sdf.cone(P, SHOULDER * m, ELBOW * m, 0.078, 0.072)
    arm = sdf.join(arm, sdf.cone(P, ELBOW * m, WRIST * m, 0.07, 0.077), 0.03)
    mitt = sdf.superellipsoid(P, (WRIST + vec(0.018, 0, -0.014)) * m, vec(0.085, 0.082, 0.083))
    arm = sdf.join(arm, mitt, 0.04)
    foot = sdf.superellipsoid(P, vec(0.147 * s, -0.045, 0.078), vec(0.13, 0.168, 0.092), 2.3)
    leg = sdf.join(foot, sdf.superellipsoid(P, vec(0.137 * s, 0.0, 0.165), vec(0.118, 0.13, 0.12)), 0.07)
    return arm, sdf.keep(leg, -P[:, 2] + 0.001, 0.03)


def body(P):
    d = torso(P)
    for s in (1, -1):
        arm, leg = _limbs(P, s)
        d = sdf.join(sdf.join(d, leg, 0.05), arm, 0.075)
    return sdf.join(d, sdf.tube(P, TAIL_LINE[:, :3], TAIL_LINE[:, 3], 0.03), 0.09)


def on_head(x, z, lift=0.0):
    """The points of the face seen at (x, z) from the front, and their normals."""
    x, z = np.atleast_1d(x), np.atleast_1d(z)
    o = np.column_stack([x, np.full(len(x), -1.2), z])
    P = sdf.march(head, o, np.tile(vec(0, 1, 0), (len(x), 1)))
    N = sdf.normals(head, P, 6e-3)
    return P + N * np.reshape(lift, (-1, 1)), N


def around(f, z_of_y, count, out, dz):
    """A ring round a shape: rows of points `out` from its surface and `dz` up."""
    a = np.linspace(0, 2 * np.pi, count, endpoint=False)
    D = np.column_stack([np.sin(a), -np.cos(a), np.zeros(count)])
    rows = []
    for o, h in zip(out, dz):
        z = np.full(count, z_of_y(0.0)) + h
        for _ in range(4):
            P = sdf.march(f, np.column_stack([np.zeros(count), np.zeros(count), z]) + D * 1.2, -D)
            z = z_of_y(P[:, 1]) + h
        rows.append(P + D * np.reshape(o(a) if callable(o) else o, (-1, 1)))
    loc = np.concatenate([np.column_stack([a, np.full(count, h), np.full(count, k)]) for k, h in enumerate(dz)])
    return np.concatenate(rows), loc, len(dz), count


def frame_on(P, N, up=vec(0, 0, 1)):
    """Axes of something fixed at P facing along N: right, up, out."""
    Z = N / np.linalg.norm(N)
    X = np.cross(up, Z)
    X /= np.linalg.norm(X)
    return (P, X, np.cross(Z, X), Z)


def goggles():
    parts = []
    rim = [(0.105, -0.035), (0.128, -0.02), (0.137, 0.006), (0.136, 0.03), (0.126, 0.047), (0.111, 0.051), (0.099, 0.043), (0.094, 0.026)]
    glass = [(0.097, 0.024), (0.088, 0.034), (0.068, 0.045), (0.043, 0.053), (0.018, 0.057), (0.002, 0.058)]
    for s, tag in ((1, "R"), (-1, "L")):
        P, N = on_head(GOGGLE[0] * s, GOGGLE[1], 0.012)
        n = N[0] * vec(0.62, 1, 0.55)
        fr = frame_on(P[0], n)
        parts.append(mesh.lathe("rim" + tag, rim, 28, fr))
        parts.append(mesh.lathe("glass" + tag, glass, 28, fr, cap=True))
    # The brass bridge between them.
    x = np.linspace(-0.075, 0.075, 7)
    P, N = on_head(x, np.full(7, GOGGLE[1]), 0.03)
    ring = [(np.cos(a), np.sin(a)) for a in np.linspace(0, 2 * np.pi, 8, endpoint=False)]
    V = np.concatenate([[p + 0.019 * (vec(0, 0, 1) * c + n * d) for c, d in ring] for p, n in zip(P, N)])
    parts.append(mesh.grid("bridge", V, 7, 8, wrap_v=True))
    return parts


def strap():
    out = [-0.012, 0.012, 0.021, 0.023, 0.021, 0.012, -0.012]
    dz = [-0.047, -0.046, -0.034, 0.0, 0.034, 0.046, 0.047]
    V, loc, r, c = around(skull, lambda y: 1.098 - 0.135 * y, 64, out, dz)
    P, N = np.array([0, 0.5, 1.04]), vec(0, 1, 0.12)
    y = sdf.march(skull, np.array([[0, 1.2, 1.04]]), np.array([[0, -1.0, 0]]))[0]
    fr = frame_on(y + vec(0, 0.018, 0), N)
    w, h = 0.098, 0.07
    plate = _rounded(w, h, 0.022)
    inner = _rounded(0.052, 0.03, 0.01)
    return [
        mesh.grid("strap", V, r, c, wrap_v=True, loc=loc),
        mesh.slab("buckle", plate, fr, 0.05, 0.012),
        mesh.slab("buckleGem", inner, (fr[0] + fr[3] * 0.022, *fr[1:]), 0.02, 0.006),
    ]


def _rounded(w, h, r, n=4):
    P = []
    for cx, cy, a0 in ((w - r, h - r, 0), (r - w, h - r, 90), (r - w, r - h, 180), (w - r, r - h, 270)):
        for a in np.radians(np.linspace(a0, a0 + 90, n)):
            P.append((cx + r * np.cos(a), cy + r * np.sin(a)))
    return P


def neck(P):
    return torso(P)


def scarf():
    fold = lambda a: 0.006 * np.sin(5 * a + 0.6) + 0.004 * np.sin(9 * a)
    out = [0.004, 0.034, 0.05, lambda a: 0.052 + fold(a), lambda a: 0.047 + fold(a + 0.5), lambda a: 0.034 + fold(a), 0.004]
    dz = [0.06, 0.064, 0.045, 0.01, -0.03, -0.06, -0.066]
    V, loc, r, c = around(neck, lambda y: 0.468 + 0.03 * y, 48, out, dz)
    parts = [mesh.grid("collar", V, r, c, wrap_v=True, loc=loc, flip=True)]
    parts.append(_kerchief("kerchief", -1, 0.135, 0.42, 0.235))
    parts.append(_kerchief("kerchiefBack", 1, 0.075, 0.42, 0.3))
    bolt = [(103, 123), (95.6, 132), (99.4, 132), (97, 140), (104.8, 130), (101, 130)]
    o = sdf.march(torso, np.array([[0, -1.2, 0.372]]), np.array([[0, 1.0, 0]]))[0]
    pts = [((x - 100) * 0.0112, (131.5 - y) * 0.0112) for x, y in bolt]
    n = vec(0, -1, 0.0)
    parts.append(mesh.slab("bolt", pts, frame_on(o + vec(0, -0.05, 0), n), 0.03, 0.009, rings=3))
    return parts


def _kerchief(name, face, half, top, tip):
    """A folded triangle of cloth lying over the chest (face -1) or the back (+1)."""
    rows, cols = 9, 11
    front, back = [], []
    for i in range(rows):
        t = i / (rows - 1)
        for j in range(cols):
            u = j / (cols - 1) * 2 - 1
            x = u * half * (1 - t) ** 0.85 + 0.0
            z = top + (tip - top) * t + 0.012 * (1 - abs(u)) * 0
            p = sdf.march(torso, np.array([[x, 1.2 * face, z]]), np.array([[0, -1.0 * face, 0]]))[0]
            edge = 1 - max(abs(u) ** 6, t**8)
            wave = 0.006 * np.sin(u * 4 + t * 3)
            front.append(p + vec(0, face, 0) * (0.012 + 0.02 * edge + wave + 0.018 * (1 - t)))
            back.append(p + vec(0, face, 0) * 0.004)
    V = np.concatenate([front, back])
    F = []
    n = rows * cols
    for i in range(rows - 1):
        for j in range(cols - 1):
            a, b, c, d = i * cols + j, i * cols + j + 1, (i + 1) * cols + j + 1, (i + 1) * cols + j
            F += [[a, d, c, b]] if face < 0 else [[a, b, c, d]]
    rim = [j for j in range(cols)] + [(i + 1) * cols - 1 for i in range(1, rows)]
    rim += [(rows - 1) * cols + j for j in range(cols - 2, -1, -1)] + [i * cols for i in range(rows - 2, 0, -1)]
    for k in range(len(rim)):
        a, b = rim[k], rim[(k + 1) % len(rim)]
        F.append([a, b, b + n, a + n] if face < 0 else [b, a, a + n, b + n])
    loc = np.array([((j / (cols - 1)) * 2 - 1, i / (rows - 1), k) for k in (0, 1) for i in range(rows) for j in range(cols)])
    return mesh.Part(name, V, F, mesh.smooth_normals(V, F), loc)


def _quads(cmds, n=7):
    """An outline of quadratic curves: [(control, end), ...] from the last end."""
    P, at = [], np.array(cmds[-1][1], float)
    for c, e in cmds:
        c, e = np.array(c, float), np.array(e, float)
        for t in np.linspace(0, 1, n, endpoint=False):
            P.append(at * (1 - t) ** 2 + 2 * c * t * (1 - t) + e * t * t)
        at = e
    return np.array(P)


WING = [((156, 124), (167, 152)), ((168, 157), (163, 155)), ((152, 149), (144, 157)), ((141, 160), (138, 157)), ((130, 150), (124, 141)), ((120, 131), (126, 121))]
WING_AT = vec(0.185, 0.135, 0.41)


def wings():
    P = _quads(WING)
    parts = []
    for s, tag in ((1, "R"), (-1, "L")):
        uv = np.column_stack([(P[:, 0] - 122) * 0.0098 * s, (131 - P[:, 1]) * 0.0098])
        a = np.radians(33)
        X = vec(np.cos(a), np.sin(a) * s, 0)
        Y = vec(0, -0.12, 1) / np.linalg.norm(vec(0, -0.12, 1))
        Z = np.cross(X, Y)
        part = mesh.slab("wing" + tag, uv, (WING_AT * vec(s, 1, 1), X, Y, Z), 0.03, 0.01, bow=lambda u, v: 0.45 * u * u)
        part.data["side"] = s
        parts.append(part)
    return parts


def tail_tip():
    d = TAIL[-1] - TAIL[-2]
    d /= np.linalg.norm(d)
    fr = frame_on(TAIL[-1] + d * 0.03, d, vec(0, 1, 0.1))
    cap = [(0.045, -0.035), (0.064, -0.03), (0.069, -0.012), (0.066, 0.012), (0.058, 0.022), (0.04, 0.026)]
    a = np.linspace(np.radians(-58), np.radians(90), 11)
    orb = [(0.075 * np.cos(t) + 1e-4, 0.075 * np.sin(t) + 0.076) for t in a]
    return [mesh.lathe("cap", cap, 20, fr), mesh.lathe("orb", orb, 22, fr)]


def nose():
    P, N = on_head(0.0, 0.798)
    a = np.linspace(np.radians(-35), np.radians(90), 9)
    prof = [(0.05 * np.cos(t) + 1e-4, 0.04 * np.sin(t)) for t in a]
    return mesh.lathe("nose", prof, 20, frame_on(P[0] + N[0] * 0.006, N[0] * vec(1, 1, 0.4)), squash=(1, 0.74))


def _decal(name, c, r, lift, dome, rings=9, seg=36):
    """A lens lying on the face: what is painted on it is drawn as pictures."""
    V, loc = [], []
    ts = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    centre, _ = on_head(c[0], c[1], lift + dome)
    for k in range(1, rings):
        q = (k / (rings - 1)) ** 0.8
        x, z = c[0] + r[0] * q * np.cos(ts), c[1] + r[1] * q * np.sin(ts)
        P, _ = on_head(x, z, lift + dome * (1 - q * q))
        V.append(P)
        loc.append(np.column_stack([q * np.cos(ts), q * np.sin(ts), np.zeros(seg)]))
    V, loc = np.concatenate([*V, centre]), np.concatenate([*loc, [(0, 0, 0)]])
    part = mesh.grid(name, V, rings - 1, seg, wrap_v=True, loc=loc)
    part.F += [[len(V) - 1, j, (j + 1) % seg] for j in range(seg)]
    part.F = mesh._facing(V, part.F, np.tile(vec(0, -1, 0), (len(V), 1)))
    part.N = mesh.smooth_normals(V, part.F)
    return part


def face():
    return [
        _decal("eyeR", EYE, EYE_R, 0.004, 0.03),
        _decal("eyeL", (-EYE[0], EYE[1]), EYE_R, 0.004, 0.03),
        _decal("mouth", MOUTH, MOUTH_R, 0.004, 0.0),
    ]


def parts():
    s = [
        mesh.sculpt("head", head, (-0.74, -0.54, 0.47), (0.74, 0.5, 1.56), 2700, 0.011, mirror=True),
        mesh.sculpt("body", body, (-0.55, -0.3, -0.03), (0.6, 0.6, 0.78), 2500, 0.009),
    ]
    return s + goggles() + strap() + scarf() + wings() + tail_tip() + [nose()]
