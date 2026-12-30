"""The eighth land, under its mist: a round floor of old paving stones where
seven roots meet, broken arches, stones that glow like embers (the finale's
trail). The map keeps the mist over it until the story is won.
"""
import math

from kit import NS, box, cyl, leafy, made, mat, ring, solid, tube
from layout import OLD_FLOOR

TAU = math.tau
#: The seven notes, in the story's order (each land's own color).
NOTES = ("#e9b24a", "#4cc4ee", "#9a7bff", "#d99af0", "#fff0a0", "#ff8a4a", "#8fe8d0")


def old_floor():
    stone, gap = mat("old-stone", "#8f9bb0"), mat("old-gap", "#4d5872")
    cyl(1.25, 0.06, 0, gap, n=48)
    for r0, r1, n in ((0.98, 1.22, 24), (0.70, 0.95, 18), (0.42, 0.67, 12)):
        for i in range(n):
            a0, a1 = (i + 0.06) * TAU / n, (i + 0.94) * TAU / n
            q = [(r * math.cos(a), r * math.sin(a)) for r, a in ((r0, a0), (r1, a0), (r1, a1), (r0, a1))]
            solid([(x, y, z) for z in (0.0, 0.085) for x, y in q], [(4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)],
                  mat("old-stone%d" % ((i * 7 + n) % 3), ("#8f9bb0", "#a3adbd", "#7c88a2")[(i * 7 + n) % 3]))
    cyl(0.38, 0.09, 0, mat("old-heart", "#bfeedd", 0.4, emit=0.6, ec="#8fe8c8"), n=32)
    ring(0.4, 0.025, 0.09, stone)


def root(st, points, color):
    """A root over the ground, bark first, its note's light near the floor."""
    bark = mat("root-bark", "#8a7468", 0.9, mottle=0.35)
    glow = mat("root" + color, color, emit=1.1, mottle=0.05)
    n = len(points)
    for i in range(n - 1):
        tube([points[i], points[i + 1]], 0.13 - 0.07 * i / n, bark)
    tube([(x, y - 0.04, z + 0.07) for x, y, z in points[n // 2:]], 0.022, glow)


def arch():
    s = mat("arch-stone", "#97a2b6")
    for sg in (-1, 1):
        for k in range(4):
            box((sg * 0.34, 0, 0.09 + k * 0.17), (0.17, 0.2, 0.16), s)
    for k in range(7):
        a = math.pi * (k + 0.5) / 7
        if k == 5:
            continue  # a stone has fallen
        box((0.34 * math.cos(a), 0, 0.72 + 0.34 * math.sin(a)), (0.16, 0.2, 0.17), s, (0, -a + math.pi / 2, 0))
    box((0.62, -0.2, 0.07), (0.17, 0.18, 0.14), s, (0.2, 0.1, 0.5))


def ember_stones():
    m = mat("ember", "#ffb52e", 0.4, emit=0.9, ec="#ff9a1e")
    for x, y, r in ((0, 0, 0.12), (0.17, 0.05, 0.09), (-0.15, 0.03, 0.08), (0.05, 0.14, 0.09)):
        NS["sph"]((x, y, r * 0.6), r, m, 0.8, 2)


def roots(st):
    x, y = OLD_FLOOR
    z = st.land.ground(x, y)
    st.put(made(old_floor), x, y, 1.0, room=1.4)
    for i, col in enumerate(NOTES):
        a = math.radians(200 - i * 220 / 6)
        far = 2.25 if 0 < i < 6 else 1.95
        pts = []
        for k in range(9):
            u = k / 8
            r = far + (1.1 - far) * u
            b = a + 0.35 * math.sin(u * math.pi) * (1 if i % 2 else -1)
            px, py = x + r * math.cos(b), y + r * 0.85 * math.sin(b)
            up = max(st.land.ground(px, py), 0) if st.land.at(st.land.inland, px, py) > 0 else z
            pts.append((px, py, up + (0.04 if k in (0, 8) else 0.07 + 0.16 * math.sin(math.pi * u) * (1 + i % 2))))
        root(st, pts, col)
    gate = made(arch)
    for dx, dy, turn in ((0.55, 1.75, -0.2), (1.75, 0.95, -0.7), (-1.75, -0.75, 0.5)):
        st.put(gate, x + dx, y + dy, 1.15, turn, room=0.4)
    ember = made(ember_stones)
    for dx, dy in ((1.6, -0.35), (-1.45, 0.55), (-0.6, -1.45), (1.0, -1.4)):
        st.put(ember, x + dx, y + dy, 1.1, room=0.2)
    moss = [leafy("moss-a", ("#4f8f86", "#62a596", "#3d7670"), 0.32, 0.4), leafy("moss-b", ("#6a7fb0", "#8295c4", "#56699a"), 0.28, 0.34)]
    st.scatter(moss, 7, 26, (0.75, 1.15), 0.24)
