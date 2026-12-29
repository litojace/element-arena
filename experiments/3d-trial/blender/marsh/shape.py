"""Lily Marsh's pieces, each sculpted at its own origin with its foot at z = 0.
The game's 2D court has the same ones: hollow log, stone frog, willows, planks."""
import numpy as np

from kit import mesh, sdf
from kit.paint import Noise
from kit.sdf import vec

noise = Noise(21)
soft = lambda P, scale, amp, oct=2: amp * (noise(P, scale, oct) - 0.5)


def _part(name, piece, *a, **k):
    p = mesh.sculpt(name, *a, **k)
    p.data["piece"] = piece
    return p


def _made(piece, *parts):
    for p in parts:
        p.data["piece"] = piece
    return list(parts)


# ── the hollow log ──
LOG_Z, LOG_R, LOG_L = 0.55, 0.62, 1.7


def log(P):
    x, y, z = P[:, 0], P[:, 1], P[:, 2] - LOG_Z
    r, a = np.hypot(y, z), np.arctan2(z, y)
    twist = a + x * 0.12
    ridge = np.abs(np.sin(twist * 9 + 2.2 * noise(np.column_stack([x * 1.6, np.cos(a) * 2, np.sin(a) * 2]), 1.0, 2)))
    bark = LOG_R + 0.05 * ridge**0.7 - 0.02 + soft(P, 1.4, 0.12) + 0.03 * np.cos(x * 1.1)
    end = LOG_L + 0.07 * np.sin(a * 3 + 1) + 0.04 * np.sin(a * 7)
    d = np.maximum(r - bark, np.abs(x) - end) * 0.8
    d = sdf.join(d, sdf.cone(P, vec(0.55, -0.35, 0.95), vec(0.85, -0.72, 1.3), 0.17, 0.12), 0.12)
    d = sdf.carve(d, sdf.cone(P, vec(0.83, -0.7, 1.28), vec(0.95, -0.85, 1.42), 0.075, 0.09), 0.03)
    hole = 0.43 + soft(P + 5, 2.2, 0.07)
    d = sdf.carve(d, (r - hole), 0.06)
    for x0, y0, sx, sy, h in ((-0.75, 0.05, 0.62, 0.34, 0.07), (0.35, 0.2, 0.5, 0.3, 0.06), (1.25, 0.0, 0.3, 0.3, 0.06), (-1.35, 0.15, 0.24, 0.26, 0.05)):
        top = LOG_Z + np.sqrt(max(LOG_R**2 - y0**2, 0)) + 0.0
        d = sdf.join(d, sdf.superellipsoid(P, vec(x0, y0, top), vec(sx, sy, h + 0.03)) + soft(P, 9, 0.05), 0.05)
    return d


def log_life():
    out = []
    for x0, a, r in ((-1.05, 1.18, 0.12), (-0.86, 1.02, 0.085), (-1.18, 0.98, 0.07), (0.98, 1.3, 0.1), (1.14, 1.12, 0.07)):
        base = vec(x0, -np.cos(a) * 0.62, LOG_Z + np.sin(a) * 0.62)
        up = vec(0.1 * np.sin(x0 * 9), -0.25, 1)
        out += mushroom(base, up / np.linalg.norm(up), r)
    for x0, z0, r in ((0.1, 0.72, 0.17), (0.3, 0.52, 0.14), (-0.02, 0.45, 0.1)):
        n = vec(0, -np.sqrt(max(1 - ((z0 - LOG_Z) / 0.66) ** 2, 0.1)), (z0 - LOG_Z) / 0.66)
        fr = (vec(x0, 0, LOG_Z) + n * 0.6, vec(1, 0, 0), vec(0, -1, 0), vec(0, 0, 1))
        shelf = [(0.02, -0.035), (r * 0.7, -0.02), (r, 0.0), (r * 0.98, 0.016), (r * 0.8, 0.03), (0.01, 0.042)]
        out.append(mesh.lathe(f"shelf{len(out)}", shelf, 18, fr, squash=(1, 0.8)))
    return out


def mushroom(at, up, r, tag=[0]):
    tag[0] += 1
    fr = sdf_frame(at, up)
    stem = [(r * 0.36, -0.05), (r * 0.3, r * 0.5), (r * 0.26, r * 1.05), (r * 0.3, r * 1.25)]
    cap = [(r * 0.24, r * 1.0), (r * 0.8, r * 0.98), (r * 1.0, r * 1.04), (r * 1.02, r * 1.16), (r * 0.9, r * 1.42), (r * 0.62, r * 1.66), (r * 0.3, r * 1.78), (0.002, r * 1.81)]
    return [mesh.lathe(f"stem{tag[0]}", stem, 10, fr), mesh.lathe(f"cap{tag[0]}", cap, 18, fr)]


def sdf_frame(at, up):
    X = np.cross(vec(0, 1, 0.01), up)
    X /= np.linalg.norm(X)
    return (np.asarray(at, float), X, np.cross(up, X), up)


# ── the stone frog on its leaf plinth ──
def plinth(P):
    a = np.arctan2(P[:, 1], P[:, 0])
    r = 0.93 + 0.018 * np.cos(a * 9) + soft(P, 3, 0.03)
    d = sdf.cylinder(P, vec(0, 0, 0.13), r, 0.15, r=0.05)
    leaf = sdf.cylinder(P, vec(0, 0, 0.33), 0.8 + 0.03 * np.cos(a * 7), 0.065, r=0.05)
    vein = np.abs(np.sin(a * 4.5)) * np.hypot(P[:, 0], P[:, 1])
    leaf = sdf.carve(leaf, np.maximum(vein - 0.018, 0.375 - P[:, 2]), 0.025)
    return sdf.join(d, leaf, 0.03) + soft(P, 7, 0.012)


FROG = 0.385


def frog(P):
    Q = P - vec(0, 0.05, FROG)
    M = np.column_stack([np.abs(Q[:, 0]), Q[:, 1], Q[:, 2]])
    d = sdf.superellipsoid(Q, vec(0, 0.06, 0.42), vec(0.47, 0.42, 0.45))
    d = sdf.join(d, sdf.superellipsoid(Q, vec(0, -0.1, 0.86), vec(0.5, 0.36, 0.27), 2.2), 0.12)
    d = sdf.join(d, sdf.superellipsoid(M, vec(0.27, -0.1, 1.1), vec(0.155, 0.16, 0.155)), 0.05)
    d = sdf.join(d, sdf.superellipsoid(M, vec(0.44, 0.08, 0.2), vec(0.24, 0.36, 0.23)), 0.05)
    d = sdf.join(d, sdf.cone(M, vec(0.27, -0.24, 0.42), vec(0.23, -0.36, 0.07), 0.105, 0.085), 0.05)
    for off in (-0.085, 0.0, 0.085):
        d = sdf.join(d, sdf.superellipsoid(M, vec(0.23 + off, -0.47 + abs(off) * 0.5, 0.045), vec(0.05, 0.1, 0.05)), 0.03)
        d = sdf.join(d, sdf.superellipsoid(M, vec(0.52 + off, -0.3 + abs(off) * 0.4, 0.045), vec(0.055, 0.12, 0.05)), 0.03)
    mouth = np.maximum(np.abs(Q[:, 2] - 0.79 - 0.55 * Q[:, 0] ** 2) - 0.012, Q[:, 1])
    d = sdf.carve(d, np.maximum(mouth, np.abs(Q[:, 0]) - 0.38), 0.03)
    lid = np.maximum(np.abs(M[:, 2] - 1.075 + 2.6 * (M[:, 0] - 0.27) ** 2) - 0.01, M[:, 1] + 0.12)
    d = sdf.carve(d, np.maximum(lid, np.abs(M[:, 0] - 0.27) - 0.1), 0.022)
    return d + soft(P, 6, 0.018)


# ── stones ──
def rock(seed, r, squash=2.6):
    rng = np.random.default_rng(seed)
    cuts = rng.normal(size=(9, 3))
    cuts /= np.linalg.norm(cuts, axis=1, keepdims=True)
    depth = rng.uniform(0.72, 0.94, 9)

    def f(P):
        c = vec(0, 0, r[2] * 0.42)
        d = sdf.superellipsoid(P, c, np.array(r), squash)
        for n, k in zip(cuts, depth):
            d = sdf.keep(d, ((P - c) / r) @ n * min(r) - k * min(r), 0.09 * min(r) / 0.4)
        return d + soft(P + seed, 3.2 / max(r), 0.06 * max(r)) + soft(P + seed, 14, 0.012)

    return f


def step_stone(P):
    a = np.arctan2(P[:, 1], P[:, 0])
    r = 0.46 + 0.05 * np.sin(a * 2 + 1) + 0.025 * np.sin(a * 5)
    return sdf.cylinder(P, vec(0, 0, 0.0), r, 0.085, r=0.045) * 0.9 + soft(P, 5, 0.02)


# ── the plank walk ──
def walk():
    rng = np.random.default_rng(4)
    out = []
    for i in range(8):
        x = (i - 3.5) * 0.335
        w, l, t = 0.148, 0.62 + rng.uniform(-0.05, 0.05), np.radians(rng.uniform(-4, 4))
        tilt = rng.uniform(-0.03, 0.03)
        X, Y = vec(np.cos(t), np.sin(t), tilt), vec(-np.sin(t), np.cos(t), 0)
        X /= np.linalg.norm(X)
        edge = [(-w, -l), (-w * 0.3, -l - 0.015), (w * 0.4, -l + 0.01), (w, -l - 0.01)]
        for v in np.linspace(-l * 0.8, l * 0.8, 6):
            edge.append((w + rng.uniform(-0.008, 0.008), v))
        edge += [(w, l), (w * 0.3, l + 0.015), (-w * 0.5, l - 0.01), (-w, l + 0.01)]
        for v in np.linspace(l * 0.8, -l * 0.8, 6):
            edge.append((-w + rng.uniform(-0.008, 0.008), v))
        fr = (vec(x, rng.uniform(-0.03, 0.03), 0.13 + rng.uniform(-0.008, 0.008)), X, Y, np.cross(X, Y))
        p = mesh.slab(f"plank{i}", edge, fr, 0.075, 0.016)
        p.data["seed"] = i
        out.append(p)
    for i, y in enumerate((-0.4, 0.4)):
        fr = (vec(0, y, 0.045), vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1))
        p = mesh.slab(f"plankBeam{i}", [(-1.36, -0.06), (1.36, -0.06), (1.36, 0.06), (-1.36, 0.06)], fr, 0.1, 0.015)
        p.data["seed"] = 20 + i
        out.append(p)
    return out


# ── the earth bank: one length of it, which joins onto itself ──
BANK = 6.0
BANK_H = 1.15


def _round(P, k):
    """P with x rolled up, so noise read from it repeats every BANK."""
    a = P[:, 0] / BANK * 2 * np.pi
    R = BANK / (2 * np.pi)
    return np.column_stack([np.cos(a) * R, np.sin(a) * R + P[:, 1], P[:, 2]]) * k


def bank_stones():
    rng = np.random.default_rng(12)
    return [(rng.uniform(-3, 3), rng.uniform(0.12, 0.92), rng.uniform(0.09, 0.24), rng.uniform(0.7, 1.4)) for _ in range(17)]


def bank_roots():
    rng = np.random.default_rng(8)
    out = []
    for i in range(9):
        x = -3 + (i + rng.uniform(0.1, 0.9)) * BANK / 9
        pts = [vec(x, 0.03, BANK_H - 0.08)]
        for z in (0.8, 0.5, 0.22):
            if z < 0.4 and rng.random() < 0.35:
                break
            pts.append(vec(pts[-1][0] + rng.uniform(-0.24, 0.24), _bank_y(z) - rng.uniform(0.0, 0.05), z))
        out.append((mesh.smooth_line(pts, 4, closed=False), rng.uniform(0.026, 0.05)))
    return out


def _bank_y(z):
    """How far back the bank leans at each height: hollowed out under its turf."""
    t = z / BANK_H
    return -0.1 + 0.32 * t - 0.42 * np.clip(t - 0.62, 0, 1) ** 1.3 * 2.0 + 0.1 * np.sin(np.clip(t, 0, 1) * np.pi)


STONES, ROOTS = bank_stones(), bank_roots()


def bank(P):
    x, y, z = P.T
    lump = 0.3 * (noise(_round(P, 0.8), 1.0, 2) - 0.5) + 0.09 * (noise(_round(P, 3.0), 1.0, 2) - 0.5)
    d = (_bank_y(z) - y + lump) * 0.8
    d = sdf.keep(d, z - BANK_H - 0.05 + 0.4 * lump, 0.12)
    wrap = [vec(o, 0, 0) for o in (-BANK, 0, BANK)]
    for sx, sz, r, w in STONES:
        for o in wrap:
            if abs(sx + o[0]) < BANK / 2 + 0.4:
                c = vec(sx + o[0], _bank_y(sz) + 0.02, sz)
                d = sdf.join(d, sdf.superellipsoid(P, c, vec(r * w, r * 0.8, r), 2.5), 0.03)
    for line, r in ROOTS:
        for o in wrap:
            if abs(line[:, 0].mean() + o[0]) < BANK / 2 + 0.5:
                d = sdf.join(d, sdf.tube(P, line + o, np.linspace(r * 1.4, r * 0.5, len(line)), 0.02), 0.035)
    return d


def bank_part():
    """Only its face and top are kept, cut square at both ends so lengths meet."""
    rows_z = np.concatenate([np.linspace(-0.12, BANK_H - 0.12, 15), [BANK_H - 0.03]])
    cols = 73
    xs = np.linspace(-BANK / 2, BANK / 2, cols)
    V = []
    for z in rows_z:
        o = np.column_stack([xs, np.full(cols, -1.2), np.full(cols, z)])
        V.append(sdf.march(bank, o, np.tile(vec(0, 1, 0), (cols, 1)), 2.6, 60))
    for y in (0.0, 0.18, 0.5, 1.1):
        o = np.column_stack([xs, np.full(cols, y), np.full(cols, 2.4)])
        V.append(sdf.march(bank, o, np.tile(vec(0, 0, -1), (cols, 1)), 2.6, 60))
    V = np.concatenate(V)
    p = mesh.grid("bank", V, len(rows_z) + 4, cols, loc=V.copy())
    p.F = [q for q in p.F]
    N = sdf.normals(bank, V, 0.012)
    p.F = mesh._facing(V, p.F, N)
    p.N, p.shape = N, bank
    # Both ends hold the same points and light, so no seam shows.
    first, last = np.arange(0, len(V), cols), np.arange(cols - 1, len(V), cols)
    p.V[last] = p.V[first] + vec(BANK, 0, 0)
    p.N[last] = p.N[first]
    return p


# ── the willow ──
TRUNK = mesh.smooth_line([(0, 0, 0, 0.42), (0.05, 0.02, 0.6, 0.31), (-0.08, 0.04, 1.4, 0.26), (0.06, 0.0, 2.2, 0.24), (0.02, 0, 2.9, 0.2)], 5, closed=False)
LIMBS = [
    mesh.smooth_line([(0.03, 0, 2.2, 0.17), (0.5, -0.15, 2.8, 0.13), (1.0, -0.3, 3.15, 0.07)], 4, closed=False),
    mesh.smooth_line([(0.03, 0, 2.3, 0.17), (-0.5, -0.2, 2.9, 0.12), (-1.0, -0.25, 3.2, 0.07)], 4, closed=False),
    mesh.smooth_line([(0.03, 0, 2.3, 0.16), (0.1, 0.5, 2.9, 0.12), (0.1, 1.0, 3.2, 0.07)], 4, closed=False),
]


def trunk(P):
    a = np.arctan2(P[:, 1], P[:, 0])
    d = sdf.tube(P, TRUNK[:, :3], TRUNK[:, 3], 0.08)
    for i in range(7):
        t = i / 7 * 2 * np.pi + 0.4 * np.sin(i * 5)
        r = 0.95 + 0.25 * np.sin(i * 3)
        root = mesh.smooth_line(
            [(0.2 * np.cos(t), 0.2 * np.sin(t), 0.42), (0.55 * np.cos(t), 0.55 * np.sin(t), 0.11), (r * np.cos(t + 0.18), r * np.sin(t + 0.18), -0.06)], 4, closed=False
        )
        d = sdf.join(d, sdf.tube(P, root, np.linspace(0.16, 0.05, len(root)), 0.04), 0.14)
    for l in LIMBS:
        d = sdf.join(d, sdf.tube(P, l[:, :3], l[:, 3], 0.05), 0.12)
    ridge = np.abs(np.sin(a * 8 + P[:, 2] * 1.3 + 3 * noise(P, 1.3, 2)))
    return d - 0.028 * ridge + soft(P, 2.0, 0.07)


CROWN = [(0, 0, 3.75, 1.35, 0.95), (1.05, -0.25, 3.3, 0.95, 0.68), (-1.05, -0.2, 3.35, 1.0, 0.7), (0.15, 1.0, 3.35, 1.0, 0.7), (0.1, -0.95, 3.3, 0.95, 0.65), (0.75, 0.7, 3.25, 0.8, 0.6), (-0.75, 0.75, 3.2, 0.8, 0.55)]


def crown(P):
    d = None
    for x, y, z, r, h in CROWN:
        e = sdf.superellipsoid(P, vec(x, y, z), vec(r, r, h))
        d = e if d is None else sdf.join(d, e, 0.14)
    return d + soft(P, 2.4, 0.26) + soft(P, 7, 0.09)


# ── the training dummy ──
def dummy_body(P):
    sack = sdf.superellipsoid(P, vec(0, 0, 0.72), vec(0.36, 0.3, 0.36), 2.3)
    sack = sdf.join(sack, sdf.cylinder(P, vec(0, 0, 1.07), 0.19, 0.05, r=0.04), 0.07)
    head = sdf.superellipsoid(P, vec(0, -0.01, 1.4), vec(0.33, 0.3, 0.29), 2.3)
    d = sdf.join(sack, head, 0.06)
    return d + 0.008 * np.sin(np.arctan2(P[:, 1], P[:, 0]) * 11) * np.exp(-(((P[:, 2] - 1.08) / 0.12) ** 2)) + soft(P, 5, 0.03)


def dummy():
    body = _part("sack", "dummyBody", dummy_body, (-0.5, -0.45, 0.3), (0.5, 0.45, 1.8), 1100, 0.016)
    arm = [(0.0, -0.62), (0.05, -0.61), (0.055, -0.57), (0.05, 0.0), (0.055, 0.57), (0.05, 0.61), (0.0, 0.62)]
    arms = mesh.lathe("arms", arm, 10, (vec(0, 0.02, 0.92), vec(0, 1, 0), vec(0, 0, 1), vec(1, 0, 0)))
    post = mesh.lathe("post", [(0.075, -0.45), (0.075, 0), (0.07, 0.15)], 10, (vec(0, 0, 0.42), vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)))
    ring = [(0.045 * np.cos(t) + 0.205, 0.045 * np.sin(t) * 1.3) for t in np.linspace(0, 2 * np.pi, 9)]
    rope = mesh.lathe("rope", ring, 20, (vec(0, 0, 1.085), vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)))
    # A cooking pot for a helmet, a little askew.
    up = vec(0.16, 0.05, 1) / np.linalg.norm(vec(0.16, 0.05, 1))
    pot = [(0.3, -0.03), (0.375, -0.02), (0.385, 0.01), (0.345, 0.03), (0.335, 0.14), (0.29, 0.235), (0.19, 0.28), (0.06, 0.295), (0.055, 0.315), (0.06, 0.345), (0.04, 0.37), (0.002, 0.375)]
    helmet = mesh.lathe("pot", pot, 24, sdf_frame(vec(0.0, 0.0, 1.5), up))
    base = [_beam("foot0", 0.0), _beam("foot1", 90.0)]
    return [body, *_made("dummyBody", arms, rope, helmet, post), *_made("dummyBase", *base)]


def _beam(name, turn):
    a = np.radians(turn + 45)
    X, Y = vec(np.cos(a), np.sin(a), 0), vec(-np.sin(a), np.cos(a), 0)
    p = mesh.slab(name, [(-0.52, -0.085), (0.52, -0.085), (0.52, 0.085), (-0.52, 0.085)], (vec(0, 0, 0.05 + turn * 0.0004), X, Y, vec(0, 0, 1)), 0.11, 0.02)
    p.data["seed"] = 30 + turn
    return p


def parts():
    out = [
        _part("log", "log", log, (-2.0, -1.15, -0.3), (2.0, 0.95, 1.65), 2600, 0.032),
        _part("plinth", "frog", plinth, (-1.1, -1.1, -0.1), (1.1, 1.1, 0.5), 1300, 0.024),
        _part("frog", "frog", frog, (-0.85, -0.75, 0.3), (0.85, 0.75, 1.75), 2300, 0.021),
        _part("rockA", "rockA", rock(3, (0.95, 0.75, 0.72)), (-1.2, -1.1, -0.6), (1.2, 1.1, 1.3), 420, 0.04),
        _part("rockB", "rockB", rock(9, (0.6, 0.52, 0.5)), (-0.9, -0.8, -0.5), (0.9, 0.8, 0.9), 300, 0.03),
        _part("rockC", "rockC", rock(14, (0.36, 0.28, 0.2)), (-0.5, -0.5, -0.3), (0.5, 0.5, 0.5), 200, 0.018),
        _part("step", "step", step_stone, (-0.65, -0.65, -0.2), (0.65, 0.65, 0.2), 260, 0.02),
        _part("trunk", "willow", trunk, (-1.5, -1.5, -0.25), (1.5, 1.5, 3.6), 1500, 0.045),
        _part("crown", "willow", crown, (-2.5, -2.5, 2.2), (2.5, 2.5, 5.0), 1500, 0.07),
    ]
    out += _made("log", *log_life()) + _made("walk", *walk()) + _made("bank", bank_part()) + dummy()
    return out
