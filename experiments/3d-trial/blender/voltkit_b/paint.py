"""Version B's colours: the game's palette for him, laid on along his real form.

Broad, clean areas with a designed edge; the light's own steps are drawn by the
page, so only the darkest creases are painted here.
"""
import numpy as np

from kit.paint import Noise, mix, ramp, rgb, step
from . import shape
from .coat import PLAIN

CREAM, CREAM_LOW = rgb("#fffaec"), rgb("#f8dfb8")
LIGHT, GOLD, DEEP = rgb("#fff0ae"), rgb("#ffdb6b"), rgb("#f9bd55")
MARK = rgb("#7e4a22")
CYAN, TEAL, SEA = rgb("#7ff3ff"), rgb("#1f9fc4"), rgb("#135a78")
PEACH, BLUSH = rgb("#ffb48e"), rgb("#ff8f78")
SHADE = rgb("#c4703a")  # what fur falls to in its creases
BRASS = [(0, rgb("#5a3410")), (0.35, rgb("#9c6420")), (0.6, rgb("#d79c42")), (0.85, rgb("#ffe09a")), (1, rgb("#cf9540"))]
noise = Noise(11)


def settle(c, open_, shade=SHADE):
    dark = (1 - np.clip(open_, 0, 1)) ** 1.3
    return c * (1 - dark[:, None] * (1 - shade) * 0.8)


def fur(P, N):
    """Gold, warmer below, with a few long strokes combed down it."""
    c = ramp(N[:, 2] * 0.5 + 0.5, [(0, DEEP), (0.32, GOLD), (0.8, mix(GOLD, LIGHT, 0.55)), (1, LIGHT)])
    s = noise(P, (62, 62, 12), 2)
    c = mix(c, c * [0.94, 0.84, 0.7], step(0.6, 0.72, s) * 0.22)
    return mix(c, LIGHT, step(0.4, 0.28, s) * 0.4)


def cream(P, N):
    c = ramp(N[:, 2] * 0.5 + 0.5, [(0, CREAM_LOW), (0.45, CREAM), (1, CREAM)])
    return mix(c, CREAM_LOW, step(0.6, 0.74, noise(P, (62, 62, 12), 2)) * 0.45)


def zigzag(a, size):
    """A saw of soft points, for the edge where two colours of fur meet."""
    t = np.abs((a / size) % 1 - 0.5) * 2
    return size * 0.55 * (t - 0.5)


def head(P, N):
    c = fur(P, N)
    x, y, z = P.T
    ax = np.abs(x)
    # The mask: cream over the muzzle, up beside the nose, and out along the cheeks.
    top = 0.925 + 0.105 * np.exp(-((ax / 0.055) ** 2)) + 0.04 * step(0.14, 0.27, ax) + zigzag(ax + 0.4 * y, 0.052) * step(0.13, 0.2, ax)
    front = step(0.1, 0.03, y + zigzag(z, 0.05))
    c = mix(c, cream(P, N), step(0.006, -0.006, z - top) * front)
    # A blaze from the brow over the crown, widening to a point at the nape.
    wide = np.where(y < 0, 0.012 + 0.036 * step(1.1, 1.24, z), 0.05 - 0.02 * step(1.15, 0.85, z)) + zigzag(z + y, 0.07) * 0.35
    over = np.where(y < 0, step(1.085, 1.1, z), 1.0)
    c = mix(c, mix(MARK, DEEP, 0.3), step(0.005, -0.005, ax - wide) * over * (z < 1.36) * 0.85)
    # Warm skin showing through on the cheeks.
    for s in (1, -1):
        d = np.linalg.norm((P - [0.225 * s, -0.2, 0.925]) / [0.07, 0.1, 0.042], axis=1)
        c = mix(c, BLUSH, step(1.0, 0.2, d) * 0.5)
    # A lid's soft shadow round each eye, so the eye sits in the fur.
    e = np.hypot((ax - shape.EYE[0]) / shape.EYE_R[0], (z - shape.EYE[1]) / shape.EYE_R[1])
    c = mix(c, c * [0.86, 0.62, 0.5], step(1.2, 0.98, e) * step(0.78, 1.0, e) * (y < -0.1) * 0.3)
    for s in (1, -1):
        c = ear(c, P, N, s)
    return c


def ear(c, P, N, s):
    Q = shape.ear_frame(P, s)
    x, y, z = Q.T
    width, tall = shape.ear_width(z / shape.EAR_R[2]), shape.EAR_R[2]
    r = np.hypot(x / 0.152 / width, (z + 0.012) / 0.174)
    n = shape.ear_frame(P - N * 0.01, s) - Q  # inward, in the ear's own axes
    front = (n[:, 1] > 0.0) & (np.abs(x) < 0.22) & (np.abs(z) < 0.26) & (np.abs(y) < 0.1)
    # Peach skin, with the charge glowing faintly in the hollow as in the 2D game.
    inner = ramp(np.clip(r, 0, 1), [(0, mix(CYAN, CREAM, 0.15)), (0.24, mix(CYAN, CREAM, 0.4)), (0.5, mix(PEACH, CREAM, 0.25)), (0.7, PEACH), (0.88, mix(PEACH, CREAM, 0.6)), (1, CREAM)])
    c = mix(c, inner, step(1.02, 0.97, r) * front)
    # The rim and the back's top edge turn darker, as real ears do.
    edge = step(0.93, 1.12, np.hypot(x / shape.EAR_R[0] / width, z / tall)) * step(-0.12, 0.08, z) * (np.abs(x) < 0.24) * (np.abs(y) < 0.1)
    dark = np.maximum(edge * 0.6, 0.5 * step(0.02, 0.24, z + 0.3 * np.abs(x)) * (n[:, 1] < -0.002) * (np.abs(x) < 0.24) * (np.abs(y) < 0.1))
    return mix(c, mix(MARK, DEEP, 0.45), dark)


def tail_place(P):
    """How far along the tail each point is, 0..1, and whether it is on it."""
    line = shape.TAIL_LINE
    D = np.linalg.norm(P[:, None] - line[None, :, :3], axis=2)
    k = np.clip(np.argmin(D / line[None, :, 3], axis=1), 1, len(line) - 2)
    ax = line[k + 1, :3] - line[k - 1, :3]
    seg = np.linalg.norm(ax, axis=1)
    t = (k + 2 * np.einsum("ij,ij->i", P - line[k, :3], ax) / seg**2) / (len(line) - 1)
    return t, (D[np.arange(len(P)), k] < line[k, 3] * 1.25) & (P[:, 1] > 0.2)


def body(P, N):
    c = fur(P, N)
    x, y, z = P.T
    ax = np.abs(x)
    # Throat to belly, narrowing at the waist; the insides of the thighs.
    wide = np.interp(z, [0.3, 0.38, 0.5, 0.6, 0.72], [0.045, 0.092, 0.08, 0.108, 0.13]) + zigzag(z, 0.05) * 0.7
    c = mix(c, cream(P, N), step(0.006, -0.006, ax - wide) * step(0.0, -0.03, y) * (z > 0.29))
    t, on = tail_place(P)
    a = np.arctan2(x - 0.13, z - 0.5)
    pale = step(0.62, 0.66, t + zigzag(a, 0.7) * 0.05)
    c = np.where(on[:, None], mix(c, cream(P, N), pale), c)
    for at in (0.44, 0.7, 0.88):
        c = mix(c, mix(MARK, DEEP, 0.25), step(0.043, 0.036, np.abs(t - at) + zigzag(a, 0.8) * 0.02) * on * 0.88)
    # Down the back to the tail, and socks and gloves a shade deeper.
    back = step(0.004, -0.004, ax - 0.034 - zigzag(z, 0.06) * 0.4) * step(0.04, 0.08, y) * (z > 0.4) * ~on
    c = mix(c, mix(MARK, DEEP, 0.3), back * 0.85)
    sock = step(0.15, 0.06, z) * (y < 0.25) + step(0.3, 0.38, ax) * (z > 0.3) * (y < 0.12)
    c = mix(c, mix(DEEP, MARK, 0.3), np.clip(sock, 0, 1) * 0.7)
    for s in (1, -1):
        for off in (-0.027, 0.027):
            toe = step(0.0065, 0.003, np.abs(x - (shape.BALL[0] + off) * s)) * step(-0.135, -0.155, y) * step(0.078, 0.06, z)
            c = mix(c, MARK * 0.7, toe * 0.8)
        c = mitt(c, P, s)
    return c


def mitt(c, P, s):
    """The two creases on the end of a mitt."""
    Q = P * [s, 1, 1] - shape.WRIST
    along = (shape.WRIST - shape.ELBOW) / np.linalg.norm(shape.WRIST - shape.ELBOW)
    up = np.cross(along, [0, 1, 0])
    l, h = Q @ along, Q @ up
    for off in shape.CREASES:
        line = step(0.0062, 0.003, np.abs(Q[:, 1] - 0.045 * along[1] - off)) * step(0.085, 0.095, l) * step(0.045, 0.03, np.abs(h + 0.01))
        c = mix(c, MARK * 0.7, line * 0.75)
    return c


def locks(name, canvas, m, part, roots):
    """A lock starts in the colour of the skin under it and pales to its tip."""
    P, N, loc = canvas.P[m], canvas.N[m], canvas.loc[m]
    root, t, kind = roots[m], loc[:, 0], np.round(loc[:, 2])
    plain, kind = kind >= PLAIN, kind % PLAIN
    c = (head if name == "locksHead" else body)(root, N)
    tip = np.select([kind[:, None] == k for k in (0, 1, 2)], [LIGHT * np.ones_like(c), CREAM * np.ones_like(c), mix(MARK, DEEP, 0.5) * np.ones_like(c)])
    c = mix(c, tip, step(0.1, 0.75, t) * 0.85)
    whole = np.select([kind[:, None] == k for k in (0, 1, 2)], [fur(P, N), cream(P, N), mix(MARK, DEEP, 0.3) * np.ones_like(c)])
    c = np.where(plain[:, None], mix(whole, tip, step(0.55, 1.0, t) * 0.5), c)
    return mix(c, c * [0.86, 0.66, 0.5], step(0.45, 0.98, np.abs(loc[:, 1])) * step(0.95, 0.5, t) * np.where(plain, 0.12, 0.4))


def cloth(P, N, low=0.0):
    c = ramp(N[:, 2] * 0.5 + 0.5, [(0, mix(SEA, TEAL, 0.3)), (0.5, TEAL), (1, rgb("#4cc6df"))])
    # A woven twill: two sets of threads crossing.
    twill = np.sin(P @ [310, 160, 330]) * 0.5 + np.sin(P @ [-310, 160, 330]) * 0.5
    return c * (1 + 0.05 * twill[:, None]) * (1 - low)


def leather(P, N, base):
    c = ramp(N[:, 2] * 0.5 + 0.5, [(0, base * 0.62), (0.6, base), (1, base * 1.22)])
    return c * (1 + 0.22 * (noise(P, 55, 3) - 0.5))[:, None]


def brass(P, N):
    t = N[:, 2] * 0.42 + 0.52 + 0.08 * (noise(P, 24, 2) - 0.5)
    return ramp(np.clip(t, 0, 1), BRASS)


def glass(loc):
    t = np.clip(0.5 + 6.5 * (loc[:, 1] * 0.8 - loc[:, 0] * 0.4), 0, 1)
    c = ramp(t, [(0, rgb("#0d5b83")), (0.45, rgb("#25b4d8")), (0.8, rgb("#8cf0ff")), (1, rgb("#e2fdff"))])
    q, a = loc[:, 0] * 0.72 - loc[:, 1] * 0.69, loc[:, 0] * 0.69 + loc[:, 1] * 0.72
    streak = step(0.0095, 0.007, np.abs(q + 0.02)) * step(0.042, 0.037, np.abs(a)) + 0.7 * step(0.005, 0.003, np.abs(q + 0.001)) * step(0.03, 0.026, np.abs(a))
    return mix(mix(c, np.ones(3), np.clip(streak, 0, 1) * 0.9), rgb("#0a3c57"), step(0.054, 0.068, np.hypot(loc[:, 0], loc[:, 1])) * 0.75)


def membrane(loc):
    """Thin skin, gold at the shoulder and teal at the hem, with the charge running in it like veins."""
    k, q = loc[:, 0], loc[:, 1]
    c = ramp(q, [(0, rgb("#ffd777")), (0.45, rgb("#ffe9b0")), (0.8, rgb("#a9eef2")), (1, rgb("#35b3d2"))])
    c = mix(c, TEAL, step(0.95, 0.985, q))
    f = k - np.floor(np.clip(k, 0, 3.999))
    # Circuit lines: from each rib a run out between them, stepped, with a node at its end.
    wire = np.full(len(k), 9.0)
    for pts in ([(0.0, 0.4), (0.3, 0.5), (0.3, 0.68)], [(0.3, 0.55), (0.62, 0.66), (0.62, 0.84)], [(1.0, 0.46), (0.62, 0.6)]):
        for (f0, q0), (f1, q1) in zip(pts, pts[1:]):
            A, B = np.array([f0 * 0.42, q0]), np.array([f1 * 0.42, q1])
            Q = np.column_stack([f * 0.42, q])
            t = np.clip((Q - A) @ (B - A) / ((B - A) @ (B - A)), 0, 1)
            wire = np.minimum(wire, np.linalg.norm(Q - A - t[:, None] * (B - A), axis=1))
    node = np.minimum(np.hypot((f - 0.3) * 0.42, q - 0.69), np.hypot((f - 0.62) * 0.42, q - 0.85))
    line = np.maximum(step(0.014, 0.008, wire), step(0.036, 0.028, node))
    halo = step(0.07, 0.01, np.minimum(wire, node))
    c = mix(mix(c, CYAN, halo * 0.6), rgb("#e9ffff"), line)
    return c, 0.75 * line + 0.3 * halo


def paint(canvas):
    """Every part's colour; the atlas's alpha says how much a texel glows (1 none, .5 full)."""
    model = canvas.m
    all_roots = np.zeros_like(model.V)
    for i, part in enumerate(model.parts):
        if "root" in part.data:
            all_roots[model.pid == i] = part.data["root"]
    roots = canvas.take(all_roots)
    for part, m in canvas.each():
        P, N, loc, name = canvas.P[m], canvas.N[m], canvas.loc[m], part.name
        glow = np.zeros(len(P))
        open_ = canvas.light[m][:, 0]
        if name in ("head", "earR", "earL"):
            c = settle(head(P, N), open_)
        elif name == "body":
            # The head and scarf keep the light off the neck and shoulders.
            c = settle(body(P, N), open_ * (1 - 0.45 * step(0.63, 0.72, P[:, 2]) * step(0.2, 0.12, np.abs(P[:, 0]))))
        elif name.startswith("locks"):
            c = locks(name, canvas, m, part, roots)
        elif name == "brows":
            c = mix(MARK * 0.8, MARK * 1.15, step(0, 1, loc[:, 0]))
        elif name == "nose":
            c = ramp(N[:, 2] * 0.5 + 0.5, [(0, rgb("#4d2219")), (0.6, rgb("#7d3a2b")), (1, rgb("#b8685a"))])
        elif name.startswith("pad"):
            c = leather(P, N, rgb("#7a4526"))
        elif name.startswith("strap"):
            c = leather(P, N, rgb("#1f8fb4"))
            stitch = step(0.0028, 0.0016, np.abs(np.abs(loc[:, 1]) - 0.0225)) * (np.sin(loc[:, 0] * 72) > -0.1)
            c = mix(c, rgb("#d9fbff"), stitch * 0.9)
        elif name.startswith("glass"):
            c, glow = glass(loc), glow + 0.12
        elif name == "buckleGem":
            c, glow = ramp(N[:, 2] * 0.5 + 0.5, [(0, SEA), (0.6, TEAL), (1, CYAN)]), glow + 0.3
        elif name.startswith(("rim", "bridge", "screw", "buckle", "cap")):
            c = brass(P, N)
            if name.startswith("rim"):
                c = mix(c, rgb("#4f2e10"), step(0.9, 1.0, loc[:, 2]) * 0.7)
        elif name.startswith("collar"):
            c = cloth(P, N) * (0.62 + 0.38 * step(-0.034, 0.0, loc[:, 1]))[:, None]
            c = mix(c, c * 0.72, step(0.35, 0.95, np.sin(4 * loc[:, 0] + (0.4 if name[-1] == "0" else 2.2) + 3.6)) * 0.55)
        elif name.startswith(("kerchief", "streamer")):
            c = cloth(P, N)
            hem = np.maximum(np.abs(loc[:, 0]), loc[:, 1] if name[0] == "s" else 0.0)
            c = mix(c, rgb("#d9fbff"), step(0.8, 0.83, hem) * step(0.93, 0.9, hem) * 0.75)
        elif name == "bolt":
            c = ramp(np.clip(N[:, 2] * 0.4 + 0.6, 0, 1), [(0, rgb("#b8741c")), (0.5, rgb("#ffcf3f")), (1, rgb("#fff6cd"))])
            glow += 0.4
        elif name.startswith("membrane"):
            c, glow = membrane(loc)
        elif name.startswith("rib"):
            c = mix(rgb("#c98232"), TEAL, step(0.55, 1.0, loc[:, 0]))
        elif name == "orb":
            c = ramp(np.clip(0.35 + 0.6 * N[:, 2], 0, 1), [(0, rgb("#12a0cf")), (0.5, CYAN), (1, np.ones(3))])
            glow += 0.85
        else:
            raise KeyError(f"voltkit_b paint: no colour for part {name}")
        canvas.color[m] = c
        canvas.alpha[m] = 1 - 0.5 * np.clip(glow, 0, 1)
