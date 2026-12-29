"""The Plaza, small: the game's own town square (its fountain on a round
paving, the lamps on their strings, the stage and its big screen, the ball
pitch, the running track) with a row of houses round it. The paving's rings
and colored points are in land.py (`_paving`).
"""
import math

from houses import cottage, round_house
from kit import NS, ball, box, cyl, made, mat, ring, solid, tube
from layout import PITCH, PLAZA, PLAZA_R, STAGE, TRACK

TAU = math.tau


def fountain():
    stone, rim, water = mat("fount", "#e6d8bd"), mat("fount-rim", "#fbf0d8"), mat("fount-water", "#3fb4e0", 0.15, emit=0.12, ec="#4cc4ee")
    jet = mat("spray", "#f2ffff", emit=0.35, ec="#c8f4ff")
    cyl(0.62, 0.05, 0, rim, n=36)
    cyl(0.54, 0.17, 0, stone, n=36)
    ring(0.5, 0.045, 0.18, rim)
    cyl(0.46, 0.02, 0.15, water, n=36)
    for z, r in ((0.42, 0.24), (0.68, 0.13)):
        cyl(0.05, 0.28, z - 0.28, stone, n=12)
        cyl(r * 0.35, 0.07, z - 0.04, rim, r2=r, n=24)
        cyl(r * 0.88, 0.012, z + 0.025, water, n=24)
    for n, r0, z0, r1, z1 in ((10, 0.23, 0.45, 0.4, 0.17), (6, 0.12, 0.71, 0.21, 0.45)):
        for i in range(n):
            a = i * TAU / n
            pts = [(r0 + (r1 - r0) * u, z0 + 0.10 * math.sin(math.pi * min(u * 1.3, 1)) - (z0 - z1) * u * u) for u in (0, 0.2, 0.4, 0.6, 0.8, 1)]
            tube([(r * math.cos(a), r * math.sin(a), z) for r, z in pts], 0.011, jet)
    tube([(0, 0, 0.7), (0, 0, 0.9)], 0.018, jet)


def stage():
    """The stage: its boards, its rig and the big screen's bands of light."""
    dark, rig = mat("stage", "#3b3560"), mat("rig", "#5a5486", 0.5, 0.3)
    box((0, 0, 0.09), (1.15, 0.6, 0.18), dark)
    box((0, 0, 0.185), (1.1, 0.55, 0.02), mat("boards", "#c79a66"))
    for i in range(3):
        box((0, -0.34 - i * 0.05, 0.13 - i * 0.045), (0.4, 0.06, 0.045), mat("sill", "#cdbb9c"))
    for sg in (-1, 1):
        box((sg * 0.56, 0.2, 0.55), (0.07, 0.07, 0.8), rig)
        box((sg * 0.44, -0.16, 0.29), (0.13, 0.13, 0.2), mat("speaker", "#2b2746"))
    box((0, 0.2, 0.97), (1.22, 0.1, 0.08), rig)
    box((0, 0.24, 0.6), (0.98, 0.05, 0.62), mat("screen-back", "#241f42"))
    for i, c in enumerate(("#ff6fae", "#b07bff", "#5fa8ff", "#46d8c8")):
        box((-0.345 + i * 0.23, 0.205, 0.6 + 0.05 * math.sin(i * 2)), (0.19, 0.02, 0.26 + 0.13 * (i % 2)), mat("glow" + c, c, emit=1.0, mottle=0.03))
    for i in range(5):
        ball((-0.46 + i * 0.23, 0.12, 0.92), 0.04, mat("lit-stage", "#fff0b8", emit=1.6, ec="#ffd98a"), 1, 2)


def flat_ring(a, b, k, z, m, n=48):
    """A flat band of an oval: from its radius (a, b) in by the share k."""
    v = [(q * a * math.cos(i * TAU / n), q * b * math.sin(i * TAU / n), z) for q in (1, 1 - k) for i in range(n)]
    return solid(v, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m)


def track():
    a, b = TRACK[2:]
    cyl(1, 0.03, 0, mat("track", "#c4553f"), n=48).scale = (a, b, 1)
    cyl(1, 0.034, 0, mat("track-in", "#7fb854"), n=48).scale = (a * 0.62, b * 0.5, 1)
    for k in (0.0, 0.13, 0.26):
        flat_ring(a * (1 - k * 1.02), b * (1 - k * 1.35), 0.022, 0.036 - k * 0.004, mat("lane", "#fbe9d8"))


def pitch():
    w, d = PITCH[2:]
    for i in range(6):
        box((-w / 2 + (i + 0.5) * w / 6, 0, 0.015), (w / 6, d, 0.03), mat("turf%d" % (i % 2), ("#6fb44e", "#82c55c")[i % 2]))
    line = mat("lane", "#fbe9d8")
    for y in (-d / 2, d / 2):
        box((0, y, 0.033), (w, 0.02, 0.008), line)
    for x in (-w / 2, 0, w / 2):
        box((x, 0, 0.033), (0.02, d, 0.008), line)
    ring(d * 0.17, 0.007, 0.033, line)
    for sg in (-1, 1):
        x = sg * w / 2
        tube([(x, -0.13, 0.03), (x, -0.13, 0.17), (x, 0.13, 0.17), (x, 0.13, 0.03)], 0.012, line)
    ball((0.12, -0.05, 0.075), 0.045, mat("orb", "#ffd45e", 0.4, emit=0.4), 1, 2)


def stall(col):
    def build():
        box((0, 0, 0.12), (0.4, 0.24, 0.2), mat("stall", "#b98a58"))
        box((0, 0, 0.23), (0.44, 0.28, 0.03), mat("sill", "#cdbb9c"))
        for i in range(4):
            ball((-0.13 + i * 0.09, -0.06, 0.27), 0.032, mat("fruit%d" % (i % 3), ("#e0524a", "#f0b03a", "#7fbf4a")[i % 3]), 1, 2)
        for x in (-0.19, 0.19):
            for y in (-0.14, 0.12):
                cyl(0.014, 0.46, 0, mat("pole", "#6b4a34"), n=6, loc=(x, y))
        for i in range(6):
            x0, x1 = -0.27 + 0.09 * i, -0.18 + 0.09 * i
            m = mat("aw-" + col, col) if i % 2 else mat("aw-cream", "#fff3da")
            solid([(x0, 0.16, 0.55), (x1, 0.16, 0.55), (x1, -0.2, 0.42), (x0, -0.2, 0.42), (x1, -0.21, 0.35), (x0, -0.21, 0.35)], [(3, 2, 1, 0), (5, 4, 2, 3)], m)
    return made(build)


def lamp(lit):
    def build():
        post = mat("post", "#3f3a5c")
        cyl(0.035, 0.05, 0, post, n=8)
        cyl(0.016, 0.56, 0, post, n=6)
        box((0, 0, 0.6), (0.075, 0.075, 0.1), lit)
        cyl(0.07, 0.05, 0.645, post, r2=0.01, n=4)
    return made(build)


def lamps(st):
    """The lamps round the paving, a string of small lights between them."""
    post, wire = lamp(st.lit), mat("wire", "#4c4468")
    x, y = PLAZA
    z = st.land.ground(x, y)
    stand = [(x + (PLAZA_R + 0.02) * math.cos(a), y + (PLAZA_R - 0.04) * math.sin(a)) for a in (math.radians(d) for d in (12, 58, 122, 168, 214, 260, 280, 326))]
    for p in stand:
        st.put(post, *p, 1.0)
    bulbs = [mat("bulb" + c, c, emit=1.2, mottle=0.02) for c in ("#ffd45e", "#ff8fb0", "#8fe0ff", "#b8f08a")]
    for i, (a, b) in enumerate(zip(stand, stand[1:])):
        if i in (1, 5):
            continue  # the roads come in here
        pts = [(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, z + 0.62 - 0.16 * math.sin(math.pi * u)) for u in (k / 8 for k in range(9))]
        tube(pts, 0.006, wire)
        for k in range(1, 8):
            ball(pts[k], 0.02, bulbs[(i + k) % 4], 1, 1)


def town(st):
    x, y = PLAZA
    st.put(made(fountain), x, y, 1.15, tall=1.1)
    st.put(made(stage), *STAGE, 1.1, -0.12, room=0.8)
    st.put(made(track), *TRACK[:2], room=0.95)
    st.put(made(pitch), *PITCH[:2], 1.0, 0.08, room=0.85)
    lamps(st)
    red, blue, gold, green, plum = "#d8604e", "#4f86c6", "#e0a13e", "#5aa46a", "#a46cc0"
    kinds = {
        "red": cottage("town-red", "#f7ead0", red, st.lit, wing=True),
        "blue": cottage("town-blue", "#fbf0dc", blue, st.lit, h=0.5, dormer=True),
        "gold": round_house("town-gold", "#f7ead0", gold, st.lit),
        "green": cottage("town-green", "#f3e2c4", green, st.lit),
        "plum": cottage("town-plum", "#f7ead0", plum, st.lit, h=0.46, rise=0.4),
    }
    for kind, dx, dy, turn in (("blue", -0.98, 1.72, 0.35), ("green", -1.72, 2.0, 0.5), ("plum", 1.22, 1.45, -0.4), ("red", 2.02, 1.42, -0.3),
                               ("gold", -2.35, 0.25, 0.0), ("red", 1.45, -1.3, -0.45), ("gold", 0.62, 2.1, 0.0), ("blue", -2.35, -1.75, 0.4)):
        st.put(kinds[kind], x + dx, y + dy, 1.0, turn, room=0.42)
    for col, dx, dy, turn in (("#e0524a", -1.0, -1.22, 0.25), ("#3f7fd0", 1.0, -1.0, -0.3), ("#4fa860", -1.42, 0.95, 0.3)):
        st.put(stall(col), x + dx, y + dy, 0.95, turn, room=0.3)
