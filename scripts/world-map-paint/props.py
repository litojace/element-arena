"""The things that stand in each land: the same landmarks, trees and houses
its trail shows (apps/client/src/story/world/trail/paint/<name>)."""
import math
import random

from kit import (NS, ball, barrel, bonsai, box, cone_tent, cottage, cyl, gable, leafy, made, mat, pine, ring, solid,
                 stamp, tube, windows)
from layout import DOZY_TOP, PLAZA, REGIONS, SPIRE, STAIR, VOLCANO
from land import curve
from layout import ROAD

TAU = math.tau


class Stage:
    """The land, and what already stands on it."""

    def __init__(self, land, night):
        self.land, self.rnd, self.taken = land, random.Random(5), []
        self.lit = mat("lit", "#ffcf6a", emit=3.2 if night else 1.2, ec="#ffb040")
        self.night = night
        for r in REGIONS:
            self.taken.append((*r.stop, 0.75))
        self.taken += [(*SPIRE, 2.7), (*PLAZA, 1.35), (*VOLCANO, 1.7)]

    def put(self, mesh, x, y, s=1.0, turn=0.0, tall=1.0, room=0.0, up=0.0):
        if self.land.at(self.land.inland, x, y) < 0.15:
            raise ValueError(f"{mesh.name} at ({x:.1f}, {y:.1f}) stands past the land's edge")
        if room:
            self.taken.append((x, y, room))
        return stamp(mesh, x, y, self.land.ground(x, y) + up, s, turn, tall)

    def free(self, x, y, room, keep_road=0.5):
        L = self.land
        if L.at(L.inland, x, y) < 0.45 or L.at(L.wet, x, y) > 0.02 or L.at(L.slope, x, y) > 0.7:
            return False
        if min(L.at(L.road, x, y), L.at(L.spur, x, y)) < keep_road or L.at(L.hot, x, y) > 0.05:
            return False
        return all(math.hypot(x - a, y - b) > room + c for a, b, c in self.taken)

    def scatter(self, meshes, region, count, s=(0.8, 1.2), room=0.16, box_=None, share=0.7, keep_road=0.5):
        """Sow a wood: `region` is an index into the land's shares (8: the meadow)."""
        L, r, done = self.land, self.rnd, 0
        x0, x1, y0, y1 = box_ or (-12, 12, -12, 12)
        for _ in range(count * 60):
            if done >= count:
                break
            x, y = r.uniform(x0, x1), r.uniform(y0, y1)
            if L.at(L.w[region], x, y) < share or not self.free(x, y, room, keep_road):
                continue
            self.put(r.choice(meshes), x, y, r.uniform(*s), r.uniform(0, TAU), room=room)
            done += 1


# ------------------------------------------------------------ 1 the Vale
def coliseum():
    stone, dark, cap = mat("vale-stone", "#d9bd8c"), mat("vale-dark", "#5d4030"), mat("vale-cap", "#f0dcb2")
    R, h, n = 1.0, 0.62, 40
    v, f = [], []
    for z, r in ((0, R), (h, R * 0.98), (h, R * 0.84), (0.10, R * 0.58)):
        v += [(r * math.cos(i * TAU / n), r * math.sin(i * TAU / n), z) for i in range(n)]
    for j in range(3):
        f += [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for i in range(n)]
    solid(v, f, stone)
    cyl(R * 0.6, 0.11, 0, mat("vale-sand", "#f3dfae"), n=n)
    for k in range(3):
        ring(R * (0.65 + k * 0.07), 0.016, 0.2 + k * 0.14, cap)
    ring(R * 0.985, 0.035, h, cap)
    ring(R * 1.0, 0.025, h * 0.52, cap)
    for row, z in enumerate((0.06, 0.38)):
        for i in range(24):
            a = i * TAU / 24 + row * 0.13
            if row == 0 and abs(a - TAU * 0.75) < 0.2:
                continue
            box((R * 0.995 * math.cos(a), R * 0.995 * math.sin(a), z + 0.08), (0.05, 0.11, 0.16), dark, (0, 0, a))
    box((0, -R, 0.17), (0.34, 0.12, 0.36), cap)
    box((0, -R - 0.05, 0.14), (0.2, 0.06, 0.28), mat("vale-gate", "#7a4a2a"))
    for i in range(6):
        a = i * TAU / 6 + 0.3
        x, y = R * 0.92 * math.cos(a), R * 0.92 * math.sin(a)
        tube([(x, y, h), (x, y, h + 0.34)], 0.014, mat("pole", "#6b4a34"))
        box((x + 0.09, y, h + 0.27), (0.18, 0.015, 0.11), mat("flag%d" % (i % 2), ("#e8b63a", "#3d5fae")[i % 2]))


def columns():
    s = mat("vale-stone", "#d9bd8c")
    for x, h in ((-0.16, 0.95), (0.16, 0.6)):
        cyl(0.075, h, 0, s, n=12, loc=(x, 0))
        box((x, 0, 0.03), (0.22, 0.22, 0.06), s)
        box((x, 0, h), (0.2, 0.2, 0.06), s)


def ambers():
    m = mat("amber", "#ffb52e", 0.2, emit=0.35, ec="#ff9a1e")
    for i, (x, h, t) in enumerate(((0, 0.5, 0), (-0.14, 0.36, -0.35), (0.14, 0.38, 0.35), (0.25, 0.24, 0.6), (-0.25, 0.25, -0.6))):
        NS["gem"]((x, 0, h * 0.4), 0.075, h, m, (0, t, 0))


def vale(st):
    st.put(made(coliseum), -8.2, -3.6, 1.38, room=1.5, tall=1.12)
    tents = [made(lambda a=a: cone_tent(0.3, 0.55, mat("t-" + a, a), mat("t-cream", "#fbecc8"))) for a in ("#d8705a", "#e0b05a")]
    for i, (x, y) in enumerate(((-4.6, -4.1), (-4.0, -4.7), (-4.9, -3.3), (-7.5, -6.4), (-7.0, -7.3))):
        st.put(tents[i % 2], x, y, 1.1, room=0.4)
    for x, y in ((-4.4, -7.9), (-7.2, -5.2)):
        st.put(made(columns), x, y, 1.0, room=0.3)
    for x, y, s in ((-10.0, -5.6, 1.1), (-8.4, -7.5, 1.0), (-9.7, -2.9, 0.9)):
        st.put(made(ambers), x, y, s, room=0.4)
    p = made(pine)
    st.scatter([p], 0, 34, (0.7, 1.15), 0.2)


# ------------------------------------------------------- 2 the Shallows
def crab_temple():
    s, d = mat("sea-stone", "#b9bfa0"), mat("sea-stone-d", "#8c9a86")
    for i in range(6):
        w = 2.0 - i * 0.25
        box((0, 0, 0.09 + i * 0.16), (w, w * 0.8, 0.17), s if i % 2 else d)
    for i in range(7):
        box((0, -0.86 + i * 0.09, 0.06 + i * 0.13), (0.42, 0.14, 0.13), mat("sea-step", "#dfe0c4"))
    z = 1.0
    ball((0, 0, z + 0.26), 0.36, s, 0.75, 3)
    for sg in (-1, 1):
        ball((sg * 0.42, -0.02, z + 0.36), 0.18, s, 1.05, 3)
        ball((sg * 0.5, -0.05, z + 0.53), 0.10, d, 0.9)
        ball((sg * 0.13, -0.31, z + 0.33), 0.075, mat("eye-stone", "#eef0da"))
        ball((sg * 0.13, -0.375, z + 0.33), 0.035, mat("eye-dark", "#4a5a55"))
    cyl(0.15, 0.2, z + 0.5, d, n=10)
    for i in range(5):
        a = i * TAU / 5
        box((0.13 * math.cos(a), 0.13 * math.sin(a), z + 0.74), (0.07, 0.07, 0.08), s)


def stilt_house(roof):
    def build():
        w = mat("stilt-wall", "#f1e6cd")
        for x in (-0.22, 0.22):
            for y in (-0.15, 0.15):
                cyl(0.025, 0.42, -0.3, mat("stilt", "#7a5638"), n=6, loc=(x, y))
        box((0, 0, 0.12), (0.62, 0.48, 0.05), mat("deck", "#b98a58"))
        box((0, 0, 0.28), (0.5, 0.36, 0.28), w)
        gable(0.5, 0.36, 0.24, 0.42, mat("r-" + roof, roof))
        box((0, -0.19, 0.24), (0.1, 0.03, 0.2), mat("door", "#6a4028"))
        box((0.16, -0.19, 0.3), (0.09, 0.03, 0.1), mat("pane", "#4f8fa0"))
    return made(build)


def wreck():
    w, d = mat("wreck", "#9a6f48"), mat("wreck-d", "#6a472e")
    v, f, K = [], [], 9
    for i in range(K):
        u = i / (K - 1)
        half = 0.26 * math.sin(math.pi * (0.12 + 0.8 * u)) ** 0.7
        top = 0.30 + 0.26 * abs(u - 0.45) ** 1.5 * 2.2
        x = -0.75 + 1.5 * u
        v += [(x, -half, top), (x, -half * 0.75, 0.05), (x, 0, -0.08), (x, half * 0.75, 0.05), (x, half, top)]
    for i in range(K - 1):
        f += [(i * 5 + k, (i + 1) * 5 + k, (i + 1) * 5 + k + 1, i * 5 + k + 1) for k in range(4)]
        f.append((i * 5, i * 5 + 4, (i + 1) * 5 + 4, (i + 1) * 5))
    solid(v, f, w)
    tube([(-0.1, 0, 0.2), (0.02, 0, 1.0)], 0.035, d)
    tube([(-0.28, 0.0, 0.72), (0.28, 0.0, 0.82)], 0.022, d)
    solid([(-0.24, -0.02, 0.71), (0.26, -0.02, 0.8), (0.16, -0.05, 0.42), (-0.05, -0.05, 0.5), (-0.2, -0.05, 0.36)], [(0, 1, 2, 3, 4)], mat("sail", "#efe4c8"))


def deck_plank():
    box((0, 0, 0), (0.62, 0.125, 0.05), mat("plank", "#c79a66", mottle=0.35))


def shallows(st):
    L = st.land
    st.put(made(crab_temple), -9.5, 3.0, 1.4, room=1.5, tall=1.15)
    for x, y, r in ((-8.3, -0.2, "#d8705a"), (-9.7, 0.3, "#4f9a8a"), (-5.5, 2.2, "#d8705a"), (-11.2, 1.0, "#e0a45a")):
        stamp(stilt_house(r), x, y, 0.16, 1.35, 0.0)
    stamp(made(wreck), -12.1, 2.2, 0.02, 1.25, 0.35)
    # the boardwalk, wherever the road meets water
    plank, post = made(deck_plank), None
    pts = curve(ROAD, 1500)
    walked = 0.0
    for a, b in zip(pts, pts[1:]):
        walked += math.dist(a, b)
        if walked < 0.145:
            continue
        walked = 0.0
        if L.at(L.wet, *a) > 0.12:
            turn = math.atan2(b[1] - a[1], b[0] - a[0]) - math.pi / 2
            stamp(plank, a[0], a[1], 0.30, 1.0, turn)
            if st.rnd.random() < 0.4:
                for sg in (-0.28, 0.28):
                    q = made(lambda: cyl(0.03, 0.62, -0.35, mat("stilt", "#7a5638"), n=6)) if post is None else post
                    post = q
                    stamp(q, a[0] + sg * math.cos(turn), a[1] + sg * math.sin(turn), 0.12)
    palm = made(palm_tree)
    st.scatter([palm], 1, 16, (0.8, 1.2), 0.25)
    rock = made(lambda: ball((0, 0, 0.02), 0.16, mat("searock", "#8f98a0"), 0.7, 2))
    for _ in range(26):
        a, r = st.rnd.uniform(0, TAU), st.rnd.uniform(0.5, 1)
        x, y = -9.9 + 4.0 * r * math.cos(a), 1.7 + 2.6 * r * math.sin(a)
        if L.at(L.lagoon, x, y) > 0.9 and L.at(L.road, x, y) > 0.6 and math.hypot(x + 9.5, y - 3.0) > 1.8:
            stamp(rock, x, y, 0.0, st.rnd.uniform(0.5, 1.2), a)


def palm_tree():
    tube([(0, 0, 0), (0.05, 0, 0.3), (0.13, 0, 0.62)], 0.035, mat("palm", "#a87c50"))
    g = mat("frond", "#5fa455", 0.9, mottle=0.3)
    for i in range(8):
        a = i * TAU / 8
        c, s = math.cos(a), math.sin(a)
        p = [(0.13 + c * d, s * d, 0.64 + 0.10 * math.sin(d * 8) - d * d * 0.9) for d in (0, 0.12, 0.24, 0.36)]
        w = [0.02, 0.06, 0.05, 0.005]
        v = []
        for (x, y, z), k in zip(p, w):
            v += [(x - s * k, y + c * k, z), (x + s * k, y - c * k, z)]
        solid(v, [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(3)], g)


# -------------------------------------------------------- 3 the Gardens
def pagoda(lit):
    def build():
        w, r = mat("ink-wall", "#6a5590"), mat("ink-roof", "#4b45a0", 0.6)
        for i, (s, z) in enumerate(((0.62, 0), (0.42, 0.42))):
            box((0, 0, z + 0.13), (s, s * 0.8, 0.28), w)
            windows(s, s * 0.8, 0.28, lit, 1, 3) if i == 0 else box((0, -s * 0.4 - 0.005, z + 0.14), (s * 0.5, 0.03, 0.13), lit)
            a, b = s / 2 + 0.16, s * 0.4 + 0.16
            t, h = s * 0.22, 0.17
            v = [(-a, -b, z + 0.28), (a, -b, z + 0.28), (a, b, z + 0.28), (-a, b, z + 0.28), (-t, -t * .6, z + 0.26 + h), (t, -t * .6, z + 0.26 + h), (t, t * .6, z + 0.26 + h), (-t, t * .6, z + 0.26 + h)]
            v += [((-a) * 1.0, -b, z + 0.33)]
            solid(v[:8], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (3, 2, 1, 0)], r)
            for q, u in ((0, 1), (1, 2), (2, 3), (3, 0)):
                tube([v[q], v[u]], 0.022, mat("ink-trim", "#c79a58"))
    return made(build)


def ink_gate(lit):
    def build():
        stone, r = mat("ink-stone", "#7c76a8"), mat("ink-roof", "#4b45a0", 0.6)
        for i in range(4):
            box((0, -0.42 + i * 0.09, 0.04 + i * 0.06), (1.3 - i * 0.05, 0.3, 0.08), mat("ink-step", "#a9a2d4"))
        for sg in (-1, 1):
            box((sg * 0.42, 0, 0.62), (0.22, 0.24, 0.8), stone)
            box((sg * 0.72, -0.16, 0.52), (0.07, 0.07, 0.3), mat("ink-dark", "#3a3160"))
            box((sg * 0.72, -0.16, 0.74), (0.17, 0.17, 0.2), lit)
            gable(0.16, 0.16, 0.08, 0.84, r) if False else None
        box((0, 0.02, 0.55), (0.62, 0.12, 0.72), mat("ink-door", "#8a5a3a"))
        for x in (-0.15, 0, 0.15):
            box((x, -0.05, 0.55), (0.02, 0.02, 0.7), mat("ink-door-d", "#5a3828"))
        v = [(-0.75, -0.3, 1.0), (0.75, -0.3, 1.0), (0.75, 0.3, 1.0), (-0.75, 0.3, 1.0), (-0.45, 0, 1.3), (0.45, 0, 1.3)]
        solid(v, [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (3, 2, 1, 0)], r)
        tube([v[0], v[1]], 0.03, mat("ink-trim", "#c79a58"))
        # the gate's two ears
        for sg in (-1, 1):
            solid([(sg * 0.12, 0, 1.28), (sg * 0.42, 0, 1.26), (sg * 0.34, 0, 1.58), (sg * 0.27, 0.08, 1.28)], [(0, 1, 2), (1, 3, 2), (3, 0, 2)], mat("ink-ear", "#2c2350"))
    return made(build)


def lantern(lit):
    def build():
        cyl(0.02, 0.36, 0, mat("ink-dark", "#3a3160"), n=6)
        ball((0, 0, 0.42), 0.075, lit, 1.15)
    return made(build)


def gardens(st):
    st.put(ink_gate(st.lit), -5.5, 7.95, 1.6, room=1.2, tall=1.12)
    house = pagoda(st.lit)
    for x, y, s in ((-7.6, 6.5, 1.15), (-6.6, 5.6, 1.0), (-2.3, 7.4, 1.1), (-3.0, 8.9, 1.0), (-7.7, 8.0, 1.0), (-3.0, 5.1, 1.0), (-5.0, 9.8, 0.95)):
        st.put(house, x, y, s, room=0.5, tall=1.1)
    lamp = lantern(st.lit)
    L = st.land
    for i, (x, y) in enumerate(curve(ROAD, 90)):
        if L.at(L.w[2], x, y) > 0.7 and i % 2:
            st.put(lamp, x + 0.4, y - 0.32, 1.0, room=0.1)
    wall = made(lambda: (box((0, 0, 0.13), (0.42, 0.12, 0.26), mat("ink-stone", "#7c76a8")), box((0, 0, 0.28), (0.46, 0.16, 0.05), mat("ink-step", "#a9a2d4"))))
    for x in (-7.7, -7.25, -6.8, -4.2, -3.75, -3.3):
        st.put(wall, x, 7.95, 1.0, room=0.15)
    trees = [bonsai("ink-violet", ("#8c6fd6", "#a98cf0", "#7358bd")), bonsai("ink-plum", ("#a8457c", "#c25a92", "#83355f")), bonsai("ink-teal", ("#3f6f7c", "#4f8a90", "#2f5866"))]
    st.scatter(trees, 2, 46, (0.75, 1.15), 0.24)


# ------------------------------------------------- 4 the Dozy Heights
def mushroom(cap):
    def build():
        cyl(0.2, 0.26, 0, mat("dozy-wall", "#f6ead8"), r2=0.17, n=16)
        v, f, K, J = [], [], 20, 6
        for j in range(J):
            t = j / (J - 1) * math.pi / 2
            v += [(0.36 * math.cos(t) * math.cos(i * TAU / K), 0.36 * math.cos(t) * math.sin(i * TAU / K), 0.24 + 0.28 * math.sin(t)) for i in range(K)]
        f = [(j * K + i, j * K + (i + 1) % K, (j + 1) * K + (i + 1) % K, (j + 1) * K + i) for j in range(J - 1) for i in range(K)] + [tuple(range(K - 1, -1, -1))]
        solid(v, f, mat("cap-" + cap, cap), True)
        for a, z in ((-1.9, 0.38), (-1.1, 0.42), (-1.5, 0.33)):
            ball((0.31 * math.cos(a), 0.31 * math.sin(a), z), 0.045, mat("dozy-dot", "#fff6ea"), 0.7)
        box((0, -0.19, 0.1), (0.1, 0.05, 0.18), mat("dozy-door", "#8a6aa8"))
    return made(build)


def moon_bed():
    st = mat("dozy-stone", "#e6def2")
    for i in range(3):
        cyl(0.85 - i * 0.1, 0.09, i * 0.09, st if i % 2 else mat("dozy-step", "#cbbfe4"), n=28)
    cols = ("#f2a9b8", "#9fc6e8", "#f3dca0", "#b9a6e4", "#a9dcc4")
    rnd = random.Random(3)
    for i in range(13):
        a, d = rnd.uniform(0, TAU), rnd.uniform(0.08, 0.52)
        ball((d * math.cos(a), d * math.sin(a) * 0.8, 0.32 + (0.5 - d) * 0.75), rnd.uniform(0.17, 0.24), mat("pillow%d" % (i % 5), cols[i % 5]), 0.62, 3)
    pts, K = [], 22
    out = [(0.62 * math.cos(q), 0.62 * math.sin(q)) for q in [math.radians(65 + 230 * i / K) for i in range(K + 1)]]
    inn = [(0.2 + 0.5 * math.cos(q), 0.09 + 0.5 * math.sin(q)) for q in [math.radians(282 - 205 * i / K) for i in range(K + 1)]]
    pr = [(x, z + 1.05) for x, z in out + inn]
    n = len(pr)
    v = [(x, d, z) for d in (-0.07, 0.09) for x, z in pr]
    solid(v, [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [((j + 1) % n, j, n + j, n + (j + 1) % n) for j in range(n)], mat("moon-gold", "#ffd45e", 0.35, emit=0.3, ec="#ffc040"))


def islet():
    NS["crag"](0, 0, 0, 0.75, 1.1, 4.2, 22, 8).data.materials[0] = mat("dozy-rock", "#7d69ac")
    cyl(0.75, 0.07, -0.03, mat("dozy-grass", "#9ccf9a"), n=22)


def blimp():
    v, f, K, J = [], [], 20, 13
    for j in range(J):
        u = j / (J - 1)
        r = 0.27 * math.sin(math.pi * u) ** 0.6 if 0 < u < 1 else 0.004
        v += [(-0.62 + 1.24 * u, r * math.cos(i * TAU / K), 0.5 + r * math.sin(i * TAU / K)) for i in range(K)]
    f = [(j * K + i, j * K + (i + 1) % K, (j + 1) * K + (i + 1) % K, (j + 1) * K + i) for j in range(J - 1) for i in range(K)]
    o = solid(v, f, mat("blimp-a", "#f7ecd8"), True)
    o.data.materials.append(mat("blimp-b", "#8fa6e0"))
    for k, p in enumerate(o.data.polygons):
        p.material_index = (k // K) // 2 % 2
    box((0, 0, 0.13), (0.34, 0.14, 0.12), mat("blimp-c", "#a8734a"))
    for x in (-0.12, 0.12):
        tube([(x, 0, 0.18), (x, 0, 0.27)], 0.012, mat("pole", "#6b4a34"))
    for z in (0.62, 0.38):
        solid([(-0.6, 0, 0.5), (-0.45, 0, 0.5 + (z - 0.5) * 0.8), (-0.78, 0, 0.5 + (z - 0.5) * 2.2)], [(0, 1, 2)], mat("blimp-b", "#8fa6e0"))


def rope_bridge(st, a, b):
    wood, rope = mat("plank", "#c79a66", mottle=0.35), mat("rope", "#7a5638")
    n = max(6, int(math.dist(a[:2], b[:2]) / 0.12))
    turn = math.atan2(b[1] - a[1], b[0] - a[0])
    rails = ([], [])
    for i in range(n + 1):
        u = i / n
        p = [a[k] + (b[k] - a[k]) * u for k in range(3)]
        p[2] -= 0.18 * math.sin(math.pi * u)
        box(p, (0.085, 0.3, 0.03), wood, (0, 0, turn))
        for sg, rail in ((-1, rails[0]), (1, rails[1])):
            rail.append((p[0] - sg * 0.15 * math.sin(turn), p[1] + sg * 0.15 * math.cos(turn), p[2] + 0.15))
    for rail in rails:
        tube(rail, 0.014, rope)
        for q in rail[::3]:
            tube([q, (q[0], q[1], q[2] - 0.15)], 0.01, rope)


def heights(st):
    L = st.land
    st.put(made(moon_bed), 0.9, 9.3, 1.6, room=1.45, tall=1.1)
    caps = [mushroom(c) for c in ("#e58a9a", "#b69ae0", "#8fb8d8", "#e8c07a")]
    for i, (x, y) in enumerate(((-0.7, 8.0), (-1.2, 9.2), (3.7, 8.2), (3.6, 9.5), (2.5, 10.3))):
        st.put(caps[i % 4], x, y, 1.3, room=0.5)
    # the stair up to the plateau, from the road
    step, n = mat("dozy-stair", "#efe6fa"), 13
    for i in range(n):
        u = i / (n - 1)
        x, y = STAIR, 6.15 + 1.25 * u
        box((x, y, 0.40 + (DOZY_TOP + 0.02) * u - 0.2), (0.7, 0.13, 0.42), step)
    st.taken.append((STAIR, 6.9, 0.8))
    puff = [leafy("dozy-a", ("#8fa3d8", "#a9b9e8", "#7a8cc4"), 0.28, 0.32), leafy("dozy-b", ("#c39be0", "#d9b6f0", "#a57fc8"), 0.28, 0.32)]
    st.scatter(puff, 3, 24, (0.8, 1.15), 0.2)
    rock = made(islet)
    for x, y, z, s in ((-3.3, 11.6, 2.3, 1.0), (4.8, 10.4, 2.5, 0.9)):
        stamp(rock, x, y, z, s)
        stamp(caps[int(x) % 4], x - 0.12 * s, y, z + 0.03, 0.85 * s)
        stamp(puff[int(y) % 2], x + 0.38 * s, y + 0.1, z + 0.02, 0.75 * s)
    rope_bridge(st, (-2.65, 11.3, 2.3), (-1.5, 10.2, DOZY_TOP + 0.45))
    rope_bridge(st, (4.2, 10.2, 2.5), (3.3, 9.7, DOZY_TOP + 0.45))
    stamp(made(blimp), -9.3, 8.6, 2.6, 1.4, 0.15)


# ---------------------------------------------------- 5 the Promenade
def palace(lit):
    def build():
        w, t, dome = mat("prism-wall", "#cdbbe8"), mat("prism-trim", "#f1e8fb"), mat("prism-dome", "#7fa0e6", 0.4)
        for i in range(4):
            box((0, -0.62 + i * 0.07, 0.03 + i * 0.05), (0.9 - i * 0.03, 0.34, 0.06), t)
        box((0, 0, 0.12), (2.1, 0.95, 0.24), t)
        box((0, 0, 0.55), (1.9, 0.75, 0.66), w)
        box((0, -0.05, 0.62), (1.0, 0.86, 0.8), w)
        box((0, 0, 0.9), (2.0, 0.85, 0.07), t)
        v = [(-0.56, -0.52, 1.02), (0.56, -0.52, 1.02), (0, -0.52, 1.3), (-0.56, 0.3, 1.02), (0.56, 0.3, 1.02), (0, 0.3, 1.3)]
        solid(v, [(0, 1, 2), (4, 3, 5), (1, 4, 5, 2), (3, 0, 2, 5)], t)
        for i in range(4):
            cyl(0.045, 0.72, 0.26, t, n=10, loc=(-0.42 + i * 0.28, -0.52))
        box((0, -0.49, 0.5), (0.2, 0.04, 0.5), lit)
        for x in (-0.8, -0.62, 0.62, 0.8):
            box((x, -0.385, 0.56), (0.1, 0.03, 0.34), lit)
        cyl(0.44, 0.16, 1.18, t, n=28)
        ball((0, 0.02, 1.33), 0.42, dome, 0.85, 4)
        cyl(0.05, 0.16, 1.66, mat("prism-gold", "#ffd36a", 0.3, 0.4), r2=0.01, n=10, loc=(0, 0.02))
    return made(build)


def rainbow():
    for i, c in enumerate(("#ff6b6b", "#ffa94d", "#ffe066", "#63e08a", "#5cc3ff", "#a78bfa")):
        r = 1.75 - i * 0.085
        tube([(r * math.cos(k * math.pi / 48), 0, r * math.sin(k * math.pi / 48)) for k in range(49)], 0.046, mat("bow" + c, c, emit=0.75, mottle=0.02))


def cypress():
    cyl(0.03, 0.12, 0, mat("bark", "#6b4630"), n=8)
    cyl(0.12, 0.7, 0.08, mat("cypress", "#4f8f7c", 0.95, mottle=0.3), r2=0.01, n=12)


def fountain(water="#7fe0f0"):
    def build():
        cyl(0.36, 0.1, 0, mat("fount", "#efe2c6"), n=28)
        cyl(0.31, 0.02, 0.095, mat("fount-" + water, water, 0.2, emit=0.15, ec=water), n=28)
        cyl(0.05, 0.3, 0.1, mat("fount", "#efe2c6"), n=12)
        cyl(0.17, 0.05, 0.36, mat("fount", "#efe2c6"), n=20)
        cyl(0.15, 0.02, 0.4, mat("fount-" + water, water, 0.2, emit=0.15, ec=water), n=20)
        cyl(0.03, 0.2, 0.4, mat("spray", "#f0ffff", emit=0.3, ec="#c8f4ff"), r2=0.05, n=8)
    build.__name__ = "fountain"
    return made(build)


def lamp_post(lit):
    def build():
        cyl(0.018, 0.42, 0, mat("post", "#4c4468"), n=6)
        ball((0, 0, 0.46), 0.055, lit, 1.1)
    return made(build)


def promenade(st):
    st.put(palace(st.lit), 7.4, 8.1, 1.3, room=1.6, tall=1.05)
    st.put(made(rainbow), 7.4, 8.75, 1.5, tall=1.12)
    st.put(fountain("#c4a6ff"), 7.3, 6.7, 1.0, room=0.45)
    cy = made(cypress)
    for x in (5.1, 5.45, 9.35, 9.7, 10.05):
        st.put(cy, x, 8.0 - abs(x - 7.3) * 0.1, 1.15, room=0.12)
    hall = cottage("prism-hall", "#dccdf2", "#9d8fe0", st.lit, 0.8, 0.44, 0.34, chimney=False)
    for x, y in ((4.3, 7.4), (9.6, 6.6), (8.6, 5.7), (4.9, 4.7)):
        st.put(hall, x, y, 1.05, room=0.5)
    lamp, L = lamp_post(st.lit), st.land
    for i, (x, y) in enumerate(curve(ROAD, 120)):
        if L.at(L.w[4], x, y) > 0.7 and i % 2:
            st.put(lamp, x - 0.42, y + 0.3, 1.0, room=0.08)
    st.scatter([cy, leafy("prism-tree", ("#7fb59a", "#93c9a8", "#b58fd0"), 0.26, 0.28)], 4, 40, (0.75, 1.1), 0.18)


# -------------------------------------------------------- 6 the Peaks
def candle(h, r=0.11):
    def build():
        wax = mat("wax", "#fbe8c0", 0.45)
        cyl(r, h, 0, wax, r2=r * 0.88, n=16)
        for i in range(5):
            a = i * 1.3
            ball((r * 0.9 * math.cos(a), r * 0.9 * math.sin(a), h - 0.05 - 0.05 * (i % 3)), r * 0.32, wax, 1.8)
        NS["flame"]((0, 0, h + 0.01), 0.34)
    return made(build)


def hoodoo():
    a, b = mat("hoo-a", "#b5532f"), mat("hoo-b", "#e2905c")
    for i, (r, h, z) in enumerate(((0.2, 0.2, 0), (0.15, 0.2, 0.18), (0.18, 0.16, 0.36), (0.13, 0.2, 0.5), (0.27, 0.12, 0.68))):
        cyl(r, h, z, a if i % 2 else b, r2=r * 0.92, n=11)


def brazier():
    s = mat("braz", "#7d6670")
    box((0, 0, 0.16), (0.24, 0.24, 0.32), s)
    cyl(0.13, 0.12, 0.32, mat("braz-c", "#c98a4a", 0.4, 0.4), r2=0.2, n=14)
    NS["flame"]((0, 0, 0.42), 0.55)


def wish_steps():
    s = mat("basalt", "#6d5866")
    for i in range(6):
        box((0, 0.16 * i, 0.07 + 0.13 * i), (0.95 - i * 0.06, 0.34, 0.15), mat("basalt-l", "#a5898c") if i % 2 else s)
    for sg in (-1, 1):
        for k in range(4):
            cyl(0.12, 0.45 + 0.17 * k, 0, s, n=6, loc=(sg * (0.6 + 0.02 * k), 0.05 + 0.2 * k))


def peaks(st):
    st.put(made(wish_steps), 8.7, 1.1, 1.3, room=0.9, tall=1.05)
    fire = made(brazier)
    for x, y in ((7.85, 0.95), (9.55, 0.95)):
        st.put(fire, x, y, 1.5, room=0.25)
    for x, y, h, s in ((8.7, -0.5, 0.75, 1.2), (9.0, -0.65, 0.5, 1.2), (6.0, 1.6, 0.6, 1.1), (6.25, 1.42, 0.38, 1.1), (7.9, 4.5, 0.6, 1.2), (10.6, 1.5, 0.55, 1.2)):
        st.put(candle(h), x, y, s, room=0.16)
    hut = cottage("wax-hut", "#d9b48c", "#e3b04a", st.lit)
    for x, y in ((5.6, 0.3), (5.4, -0.7), (6.2, -1.6), (5.6, 2.6), (8.3, -1.6)):
        st.put(hut, x, y, 0.95, st.rnd.uniform(-0.25, 0.25), room=0.42)
    st.scatter([made(hoodoo)], 5, 9, (0.9, 1.5), 0.3)
    st.scatter([leafy("autumn-a", ("#e0852e", "#f0a040", "#c9682a")), leafy("autumn-b", ("#d9622e", "#ee8a3c", "#b84a28"))], 5, 30, (0.7, 1.05), 0.2)


# ------------------------------------------------------ 7 the Coilworks
def tesla(bolt):
    def build():
        steel, cop = mat("coil-steel", "#56648c", 0.45, 0.3), mat("coil-copper", "#d9854e", 0.35, 0.6)
        cyl(0.2, 0.14, 0, steel, n=8)
        cyl(0.1, 0.95, 0.14, cop, n=16)
        for i in range(8):
            ring(0.115, 0.022, 0.22 + i * 0.105, mat("coil-c2", "#a85a34", 0.4, 0.5))
        ring(0.17, 0.075, 1.14, mat("coil-cap", "#c9dcf4", 0.25, 0.5))
        ball((0, 0, 1.2), 0.1, bolt)
    return made(build)


def works(lit):
    def build():
        w = mat("works", "#5a6c94")
        box((0, 0, 0.3), (1.7, 0.8, 0.6), w)
        for i in range(4):
            x = -0.64 + i * 0.425
            v = [(x - 0.21, -0.42, 0.6), (x + 0.21, -0.42, 0.6), (x + 0.21, 0.42, 0.6), (x - 0.21, 0.42, 0.6), (x - 0.21, -0.42, 0.84), (x - 0.21, 0.42, 0.84)]
            solid(v, [(0, 1, 4), (3, 5, 2), (1, 2, 5, 4), (0, 4, 5, 3)], mat("saw", "#48c0b0" if i % 2 else "#c97a4a"))
        for i in range(5):
            box((-0.62 + i * 0.31, -0.41, 0.34), (0.2, 0.03, 0.2), lit)
        box((0, -0.41, 0.06), (1.7, 0.03, 0.08), mat("haz", "#f0c040"))
        for x, h in ((0.55, 1.25), (0.25, 1.0)):
            cyl(0.09, h, 0.5, mat("stack", "#7a4a48"), r2=0.075, n=14, loc=(x, 0.25))
            ring(0.085, 0.02, h + 0.42, mat("coil-copper", "#d9854e", 0.35, 0.6), (x, 0.25))
    return made(build)


def arc(a, b, m, seed):
    r = random.Random(seed)
    n = 9
    p = [tuple(a[k] + (b[k] - a[k]) * i / n + (r.uniform(-0.1, 0.1) if 0 < i < n else 0) + (0.28 * math.sin(math.pi * i / n) if k == 2 else 0) for k in range(3)) for i in range(n + 1)]
    tube(p, 0.022, m)


def coilworks(st):
    bolt = mat("bolt-w", "#c9f2ff", emit=5 if st.night else 3, ec="#7fd6ff")
    gold = mat("bolt-g", "#fff0a0", emit=5 if st.night else 3, ec="#ffd24a")
    st.put(works(st.lit), 9.0, -3.0, 1.35, room=1.2, tall=1.1)
    # the copper ring, its coils and their arcs
    x, y = 8.0, -5.0
    z = st.land.ground(x, y)
    ring(0.95, 0.05, z + 0.05, mat("coil-copper", "#d9854e", 0.35, 0.6), (x, y))
    st.taken.append((x, y, 1.4))
    coil, tops = tesla(bolt), []
    for i, a in enumerate((0.7, 2.44, 3.9, 5.5)):
        p = (x + 1.22 * math.cos(a), y + 1.22 * math.sin(a))
        st.put(coil, *p, 1.35, room=0.2)
        tops.append((*p, z + 1.63))
    arc(tops[0], tops[1], bolt, 1)
    arc(tops[2], tops[3], gold, 2)
    houses = [cottage("coil-%d" % i, w, r, st.lit, 0.52, 0.42, h, i % 2 == 0, i % 2 == 1) for i, (w, r, h) in enumerate(
        (("#6f7fa6", "#3f9a90", 0.4), ("#8a7f9c", "#c0714a", 0.5), ("#5f7096", "#4c5f9a", 0.46), ("#7d86ac", "#3f9a90", 0.58)))]
    st.scatter(houses, 6, 34, (0.95, 1.2), 0.38, share=0.75, keep_road=0.62)
    lamp = lamp_post(st.lit)
    st.scatter([lamp], 6, 10, (1, 1), 0.1, keep_road=0.4)


# ------------------------------------------- the Plaza and the meadow
def stall(col):
    def build():
        box((0, 0, 0.12), (0.4, 0.24, 0.2), mat("stall", "#b98a58"))
        for x in (-0.19, 0.19):
            cyl(0.015, 0.42, 0, mat("pole", "#6b4a34"), n=6, loc=(x, -0.14))
        o = solid([(-0.26 + 0.52 * i / 6, y, z) for y, z in ((-0.2, 0.4), (0.14, 0.52)) for i in range(7)], [(i, i + 1, 8 + i, 7 + i) for i in range(6)], mat("aw-" + col, col))
        o.data.materials.append(mat("aw-cream", "#fff3da"))
        for i, p in enumerate(o.data.polygons):
            p.material_index = i % 2
    return made(build)


def town(st):
    x, y = PLAZA
    st.put(fountain(), x, y, 1.25, tall=1.15)
    roofs = ("#d8604e", "#4f86c6", "#e0a13e", "#5aa46a", "#a46cc0")
    houses = [cottage("town-%d" % i, "#f7ead0", r, st.lit, 0.56, 0.46, 0.36 + 0.05 * (i % 3)) for i, r in enumerate(roofs)]
    for i, (dx, dy) in enumerate(((-1.75, 0.35), (-1.6, -0.55), (-1.1, 1.35), (1.75, 0.55), (1.65, -0.4), (1.2, 1.4), (2.35, 0.1), (-2.4, -0.2), (0.35, 1.95), (1.0, -1.25), (-1.0, -1.35), (2.2, 1.2))):
        if st.land.at(st.land.inland, x + dx, y + dy) > 0.5 and min(st.land.at(st.land.road, x + dx, y + dy), st.land.at(st.land.spur, x + dx, y + dy)) > 0.42:
            st.put(houses[i % 5], x + dx, y + dy, 1.12, 0, room=0.4)
    for i, (dx, dy) in enumerate(((-0.85, 0.2), (0.85, 0.15), (-0.75, -0.6), (0.75, -0.65))):
        st.put(stall(("#e0524a", "#3f7fd0", "#4fa860", "#e8a030")[i]), x + dx, y + dy, 1.0)


def meadow(st):
    trees = [leafy("oak-a", ("#5f9a3c", "#79b34a", "#4b8234")), leafy("oak-b", ("#6fa845", "#8cc25a", "#558f3a"), 0.38, 0.3), leafy("apple", ("#6aa545", "#d85a4a", "#7fb850"), 0.3, 0.3)]
    st.scatter(trees, 8, 58, (0.65, 1.05), 0.18, share=0.6)
    hut = cottage("farm", "#f7ead0", "#c96a4a", st.lit)
    for x, y in ((3.4, 2.6), (-2.9, 3.4), (3.6, -3.6), (-3.2, -4.0)):
        if st.free(x, y, 0.3):
            st.put(hut, x, y, 0.9, 0.2, room=0.45)


LANDS = (vale, shallows, gardens, heights, promenade, peaks, coilworks, town, meadow)
