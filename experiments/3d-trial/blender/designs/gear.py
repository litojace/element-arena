"""What each design wears, sized by its table: goggles, scarf, wings or cape, tail light, nose."""
import numpy as np

from kit import mesh, sdf, wear
from kit.sdf import vec
from voltkit import shape as drawn
from voltkit_b import gear as ribbed

BOLT = [(103, 123), (95.6, 132), (99.4, 132), (97, 140), (104.8, 130), (101, 130)]


def goggles(sh):
    g, k = sh.d.goggles, sh.d.goggles.size
    at = lambda prof: [(r * k, h * k) for r, h in prof]
    lift = g.pad
    rim = at([(0.102, -0.035), (0.126, -0.022), (0.136, 0.004), (0.135, 0.028), (0.126, 0.044), (0.112, 0.05), (0.1, 0.043), (0.094, 0.026)])
    glass = at([(0.097, 0.024), (0.09, 0.035), (0.072, 0.047), (0.047, 0.056), (0.02, 0.061), (0.002, 0.062)])
    parts = []
    for s, tag in ((1, "R"), (-1, "L")):
        P, N = wear.on_front(sh.skull, g.x * s, g.z, 0.01 + lift * 0.8)
        fr = wear.frame_on(P[0], N[0] * vec(0.62, 1, 0.55))
        if g.pad:
            r = 0.136 * k
            soft = [(r - 0.02, -0.055), (r + g.pad * 0.7, -0.05), (r + g.pad, -0.03), (r + g.pad * 0.95, -0.006), (r + g.pad * 0.5, 0.008), (r - 0.012, 0.01)]
            parts.append(mesh.lathe("pad" + tag, soft, 40, fr))
        parts += [mesh.lathe("rim" + tag, rim, 40, fr), mesh.lathe("glass" + tag, glass, 40, fr, cap=True)]
        for a in np.radians([35, 155, 275]) if g.screws else ():
            o = fr[0] + (fr[1] * np.cos(a) + fr[2] * np.sin(a)) * 0.118 * k + fr[3] * 0.045 * k
            parts.append(mesh.lathe(f"screw{tag}{int(np.degrees(a))}", [(0.0105, 0), (0.0095, 0.006), (0.001, 0.008)], 10, (o, *fr[1:])))
    half = g.x - 0.1 * k
    x = np.linspace(-half, half, 9)
    P, N = wear.on_front(sh.skull, x, np.full(9, g.z), 0.026 + lift)
    ring = [(np.cos(a), np.sin(a)) for a in np.linspace(0, 2 * np.pi, 10, endpoint=False)]
    V = np.concatenate([[p + 0.02 * k * (vec(0, 0, 1) * c + n * d) for c, d in ring] for p, n in zip(P, N)])
    return parts + [mesh.grid("bridge", V, 9, 10, wrap_v=True)]


def strap(sh):
    g = sh.d.goggles
    w = g.strap
    out = [-0.012, 0.01, 0.019, 0.021, 0.019, 0.01, -0.012]
    dz = [-w, -w * 0.98, -w * 0.72, 0.0, w * 0.72, w * 0.98, w]
    low = g.z - 0.075
    V, loc, r, c = wear.around(sh.skull, lambda y: low - 0.14 * y, 72, out, dz)
    z = low - 0.14 * sh.d.head.deep
    y = sdf.march(sh.skull, np.array([[0, 1.2, z]]), np.array([[0, -1.0, 0]]))[0]
    fr = wear.frame_on(y + vec(0, 0.017, 0), vec(0, 1, 0.12))
    return [
        mesh.grid("strap", V, r, c, wrap_v=True, loc=np.column_stack([loc[:, 0], loc[:, 1] / w, loc[:, 2]])),
        mesh.slab("buckle", wear.rounded(0.094, w * 1.42, 0.022, 5), fr, 0.046, 0.013, rings=3),
        mesh.slab("buckleGem", wear.rounded(0.05, w * 0.62, 0.012, 5), (fr[0] + fr[3] * 0.02, *fr[1:]), 0.02, 0.007, rings=3),
    ]


def scarf(sh):
    k, parts = sh.d.scarf, []
    for i, (z, slant, fat) in enumerate(k.turns):
        turn = 0.6 + 1.9 * i
        fold = lambda a, q=0.0, turn=turn, fat=fat: fat * (0.1 * np.sin(4 * a + turn + q) + 0.06 * np.sin(9 * a + 2 * q))
        out = [0.0, fat * 0.72, lambda a, f=fat: f + fold(a), lambda a, f=fat: f * 1.14 + fold(a, 0.8), lambda a, f=fat: f + fold(a, 1.6), fat * 0.72, 0.0]
        dz = np.array([1.02, 1.08, 0.66, 0.0, -0.66, -1.08, -1.02]) * fat
        V, loc, r, c = wear.around(sh.torso, lambda y, z=z, slant=slant: z + slant * y, 64, out, dz)
        # loc: the angle, the height within the turn (-1..1), how far round its thickness in yarns.
        parts.append(mesh.grid(f"collar{i}", V, r, c, wrap_v=True, loc=np.column_stack([loc[:, 0], loc[:, 1] / fat, loc[:, 2]]), flip=True))
    parts.append(_point(sh))
    parts += [_streamer(sh, i, *s) for i, s in enumerate(k.streamers)]
    pts = [((x - 100) * 0.0112 * k.bolt, (131.5 - y) * 0.0112 * k.bolt) for x, y in BOLT]
    z = k.turns[0][0] - 0.07 * k.point - 0.02
    o = sdf.march(sh.torso, np.array([[0, -1.2, z]]), np.array([[0, 1.0, 0]]))[0]
    return parts + [mesh.slab("bolt", pts, wear.frame_on(o + vec(0, -0.05 - 0.3 * (k.turns[0][2] - 0.05), 0), vec(0, -1, 0.05)), 0.034, 0.01, rings=3)]


def _point(sh):
    k = sh.d.scarf
    top, long, half = k.turns[0][0] - 0.012, 0.235 * k.point, 0.15 * k.point

    def at(u, t):
        x, z = u * half * (1 - t) ** 0.8, top - long * t - 0.02 * t * (1 - abs(u))
        p = sdf.march(sh.torso, np.array([[x, -1.2, z]]), np.array([[0, 1.0, 0]]))[0]
        return p + vec(0, -1, 0) * (0.02 + 0.022 * (1 - t) + 0.007 * np.sin(u * 5 + t * 4) * (1 - t))

    return wear.cloth("kerchief", at, 12, 15, 0.008)


def _streamer(sh, i, side, long, blown):
    """A long end of the scarf, from the knot behind: it hangs, or the wind has it."""
    z0 = sh.d.scarf.turns[-1][0] + 0.01
    root = vec(0.12 * side, 0.2, z0 - 0.03 * i)

    def at(u, t):
        wave = 0.045 * np.sin(6.0 * t + 1.7 * i + u * 0.4) * t**0.5
        out = vec(side * (0.12 + 0.66 * blown) * t, (0.12 + 0.42 * blown) * t, -(1.0 - 0.9 * blown) * t + 0.3 * blown * t * t)
        flat = vec(1 - blown, 0.12, blown) / np.linalg.norm([1 - blown, 0.12, blown])  # which way its width lies
        off = vec(0, 1, 0) * wave + vec(0, 0, 1) * wave * 0.8 * blown
        return root + out * long + off + flat * u * (0.04 + 0.045 * t) - np.sign(out) * [1, 0, 1] * 0.03 * abs(u) * (t > 0.99)

    return wear.cloth(f"streamer{i}", at, 24, 7, 0.009)


def wings(sh):
    kind = sh.d.wings
    if kind == "printed":
        return _printed()
    if kind == "ribbed":
        return ribbed.wings(at=vec(0.15, 0.17, 0.37), size=sh.d.wing_size, bone=0.0125, sweep=sh.d.wing_sweep)
    if kind == "cape":
        return _cape(sh)
    raise KeyError(f"designs gear: no wings of the kind {kind}")


def _printed():
    """The 2D drawing's own wings, plump as cast vinyl."""
    P, parts = drawn._quads(drawn.WING), []
    for s, tag in ((1, "R"), (-1, "L")):
        uv = np.column_stack([(P[:, 0] - 122) * 0.0098 * s, (131 - P[:, 1]) * 0.0098])
        a = np.radians(27)
        X, Y = vec(np.cos(a), np.sin(a) * s, 0), vec(0, -0.12, 1) / np.linalg.norm([0, 0.12, 1])
        part = mesh.slab("wing" + tag, uv, (vec(0.2 * s, 0.13, 0.4), X, Y, np.cross(X, Y)), 0.05, 0.018, bow=lambda u, v: 0.45 * u * u, rings=4)
        part.data["side"] = s
        parts.append(part)
    return parts


CAPE_RIBS = 4  # panels of membrane between its five ribs


def _cape(sh):
    """Two membranes grown into one short cape: from under the scarf, over his back, a scalloped hem."""
    top = sh.d.scarf.turns[0][0] + 0.02

    def spot(k, q):
        a = (k / CAPE_RIBS - 0.5) * np.radians(158)
        f = abs(np.sin(np.pi * k))
        r = 0.2 + 0.44 * q**0.85 - 0.035 * f * q
        drop = (0.42 - 0.05 * f) * q * (1 - 0.18 * abs(np.sin(a)) ** 3)
        return vec(np.sin(a) * r * 1.06, 0.03 + np.cos(a) * r * 0.86, top - drop + 0.05 * q * q)

    return [
        wear.cloth("membraneCape", lambda u, t: spot((u + 1) / 2 * CAPE_RIBS, t), 12, 45, 0.004),
        *[wear.rod(f"ribCape{i}", np.array([spot(i, q) for q in np.linspace(0, 1.03, 9)]), 0.0135) for i in range(CAPE_RIBS + 1)],
    ]


def tail_tip(sh):
    line, k = np.array(sh.d.tail.line), sh.d.tail.orb
    d = line[-1] - line[-2]
    d /= np.linalg.norm(d)
    fr = wear.frame_on(line[-1] + d * (0.03), d, vec(0, 1, 0.1))
    cap = [(0.045, -0.035), (0.064, -0.03), (0.069, -0.012), (0.066, 0.012), (0.058, 0.022), (0.04, 0.026)]
    a = np.linspace(np.radians(-58), np.radians(90), 14)
    orb = [(0.078 * np.cos(t) + 1e-4, 0.078 * np.sin(t) + 0.079) for t in a]
    big = lambda prof: [(r * k, h * k) for r, h in prof]
    return [mesh.lathe("cap", big(cap), 24, fr), mesh.lathe("orb", big(orb), 28, fr)]


def nose(sh):
    h = sh.d.head
    P, N = wear.on_front(sh.head, 0.0, h.nose)
    a = np.linspace(np.radians(-35), np.radians(90), 10)
    k = h.nose_size
    prof = [(0.052 * k * np.cos(t) + 1e-4, 0.042 * k * np.sin(t)) for t in a]
    return mesh.lathe("nose", prof, 24, wear.frame_on(P[0] + N[0] * 0.004, N[0] * vec(1, 1, 0.4)), squash=(1, 0.74))


def _eye(sh, name, socket, rings=14, seg=48):
    """An eyeball's front, sunk in its socket; loc is the place in its picture."""
    e, (o, X, Y, Z) = sh.d.eye, socket
    a = np.linspace(0, 2 * np.pi, seg, endpoint=False)
    V, loc = [], []
    for k in range(rings):
        q = np.sin(np.pi / 2 * (k + 1) / rings)
        h = e.bulge * (1 - q**2.5) ** 0.5
        V += [o + X * e.wide * q * np.cos(t) + Y * e.tall * q * np.sin(t) + Z * h for t in a]
        loc += [(q * np.cos(t), q * np.sin(t), 0) for t in a]
    V, loc = np.array(V + [o + Z * e.bulge]), np.array(loc + [(0, 0, 0)])
    p = mesh.grid(name, V, rings, seg, wrap_v=True, loc=loc)
    p.F += [[len(V) - 1, j, (j + 1) % seg] for j in range(seg)]
    p.F = mesh._facing(V, p.F, np.tile(Z, (len(V), 1)))
    p.N = mesh.smooth_normals(V, p.F)
    return p


def face(sh):
    h = sh.d.head
    return [
        _eye(sh, "eyeR", sh.sockets[0]),
        _eye(sh, "eyeL", sh.sockets[1]),
        wear.decal("mouth", sh.head, h.mouth[:2], h.mouth[2:], 0.005, 0.0, rings=18, seg=56),
    ]


def parts(sh):
    return goggles(sh) + strap(sh) + scarf(sh) + wings(sh) + tail_tip(sh) + [nose(sh)]
