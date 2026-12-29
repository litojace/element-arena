"""Voltkit's colours, taken from the game's palette (creature-palette.ts and the
gradients of its 2.0 drawing) and laid on in 3D."""
import numpy as np

from kit.paint import Noise, mix, ramp, rgb, step
from . import shape

CREAM = rgb("#fffaea")
CREAM_SHADE = rgb("#f0c795")
LIGHT, MID, GOLD, DEEP = (rgb(h) for h in ("#fff0bb", "#ffdf7c", "#ffd05a", "#eeb243"))
MARK = rgb("#9c6c2c")
INK = rgb("#64431b")
CYAN, TEAL, SEA = rgb("#7ff3ff"), rgb("#27a5c9"), rgb("#1b6f8f")
BRASS = [(0, rgb("#5c3711")), (0.35, rgb("#94601f")), (0.62, rgb("#c98f3a")), (0.85, rgb("#f3d08a")), (1, rgb("#c08a38"))]
BLUSH = rgb("#ff8a7a")
SHADE = rgb("#c98242")  # what fur falls to in its creases: warm, never grey
noise = Noise(5)


def fur(P, N, open_, bend):
    """Gold fur: paler on top, deeper below, with short strokes combed downwards."""
    c = ramp(N[:, 2] * 0.5 + 0.5, [(0, DEEP), (0.3, GOLD), (0.62, MID), (1, LIGHT)])
    strokes = noise(P, (46, 46, 13), 3) - 0.5
    patches = noise(P, 5, 2) - 0.5
    c = c * (1 + 0.13 * strokes[:, None] + 0.05 * patches[:, None])
    return settle(c, open_, bend)


def settle(c, open_, bend, shade=SHADE, lift=0.05):
    """Occlusion as a warm multiply, ridges a little brighter."""
    dark = (1 - np.clip(open_, 0, 1)) ** 1.15
    c = c * (1 - dark[:, None] * (1 - shade) * 0.95)
    return c * (1 + lift * np.clip(bend / 18, -1, 1))[:, None]


def head(P, N, loc, light):
    open_, bend = light
    c = fur(P, N, open_, bend)
    x, y, z = P.T
    # The cream muzzle: two scallops under the eyes, running back along the jaw.
    top = 0.742 + 0.062 * np.exp(-((x / 0.115) ** 2)) - 0.03 * np.clip(np.abs(x) - 0.3, 0, 1) / 0.2
    skull = step(1.0, 0.9, np.abs(x) / 0.62 + np.clip(y, 0, 1) * 1.5 + 0.0)
    cream = step(0.007, -0.007, z - top) * skull * step(0.14, 0.02, y)
    c = mix(c, settle(CREAM * (1 + 0.06 * (noise(P, (46, 46, 13)) - 0.5))[:, None], open_, bend, CREAM_SHADE), cream)
    # The stripe from nose bridge over the crown to the nape.
    over = np.where(y < 0, step(0.935, 0.965, z), step(0.56, 0.6, z))
    wide = np.where(y < 0, 0.03 + 0.03 * np.clip(z - 0.94, 0, 0.4), 0.058 - 0.02 * np.clip(1.2 - z, 0, 0.6))
    stripe = step(0.006, -0.006, np.abs(x) - wide) * over * (z < 1.45)
    c = mix(c, c * mix(np.ones(3), MARK * 1.02, 0.78), stripe * (np.abs(x) < 0.12))
    for s in (1, -1):
        at = shape.on_head(0.378 * s, 0.7)[0][0]
        d = np.linalg.norm((P - at) / [0.105, 0.105, 0.075], axis=1)
        c = mix(c, mix(c, BLUSH, 0.8), step(1.0, 0.15, d))
        ear(c, P, N, open_, s)
    return c


def ear(c, P, N, open_, s):
    """The dish of an ear: cream, with the charge glowing in its middle."""
    from kit import sdf

    m = shape.EAR if s > 0 else shape.flip(shape.EAR)
    Q = sdf.rotate(P, m, (0, 0, 1), shape.EAR_TURN * s) - m
    Nq = sdf.rotate(N, np.zeros(3), (0, 0, 1), shape.EAR_TURN * s)
    r = np.hypot(Q[:, 0], Q[:, 2] + 0.012)
    near = (np.abs(Q[:, 0]) < 0.24) & (np.abs(Q[:, 2]) < 0.26) & (Q[:, 1] < 0.03) & (Nq[:, 1] < 0.1)
    dish = step(0.18, 0.168, r) * near
    c[:] = mix(c, mix(CREAM_SHADE, CREAM, 0.35 + 0.65 * open_), dish)
    glow = step(0.14, 0.02, r + 0.02 * (Q[:, 2] + 0.02)) * near
    c[:] = mix(c, mix(CREAM, CYAN, 0.95), glow * 0.95)


def body(P, N, loc, light):
    open_, bend = light
    c = fur(P, N, open_, bend)
    x, y, z = P.T
    # Belly.
    d = np.hypot(x / 0.176, (z - 0.255) / 0.165)
    belly = step(1.03, 0.97, d) * step(0.0, -0.05, y) * step(0.125, 0.165, z + 0.02 * np.cos(x * 9))
    c = mix(c, settle(CREAM * (1 + 0.05 * (noise(P, (46, 46, 13)) - 0.5))[:, None], open_, bend, CREAM_SHADE), belly)
    # The tail: paler to its tip, ringed.
    line = shape.TAIL_LINE
    D = np.linalg.norm(P[:, None] - line[None, :, :3], axis=2)
    k = np.argmin(D / line[None, :, 3], axis=1)
    k0 = np.clip(k, 1, len(line) - 2)
    ax = line[k0 + 1, :3] - line[k0 - 1, :3]
    ax /= np.linalg.norm(ax, axis=1, keepdims=True)
    seg = np.linalg.norm(line[k0 + 1, :3] - line[k0 - 1, :3], axis=1) / 2
    t = (k0 + np.einsum("ij,ij->i", P - line[k0, :3], ax) / seg) / (len(line) - 1)
    on = (D[np.arange(len(P)), k] < line[k, 3] * 1.12) & (t > 0.17) & (y > 0.17)
    pale = mix(c, settle(CREAM * np.ones((len(P), 1)), open_, bend, CREAM_SHADE), 0.75 * step(0.55, 1.0, t))
    c = np.where(on[:, None], pale, c)
    for at in (0.42, 0.63, 0.84):
        ring = step(0.034, 0.026, np.abs(t - at)) * on
        c = mix(c, c * mix(np.ones(3), MARK, 0.72), ring)
    # A small mark down the back, and creases on toes and mitts.
    back = step(0.004, -0.004, np.abs(x) - 0.03 * step(0.3, 0.46, z)) * step(0.05, 0.1, y) * (z > 0.32)
    c = mix(c, c * mix(np.ones(3), MARK, 0.7), back)
    for s in (1, -1):
        for off in (-0.043, 0.043):
            toe = step(0.0085, 0.004, np.abs(x - (0.147 + off) * s)) * step(-0.12, -0.15, y) * step(0.075, 0.055, z)
            c = mix(c, INK, toe * 0.72)
        a = shape.ARM_DOWN
        along = np.array([np.cos(a) * s, 0, -np.sin(a)])
        up = np.array([np.sin(a) * s, 0, np.cos(a)])
        Q = P - shape.SHOULDER * np.array([s, 1, 1])
        l, h = Q @ along, Q @ up
        for off in (-0.028, 0.028):
            crease = step(0.0075, 0.0035, np.abs(y - off)) * step(0.335, 0.35, l) * step(-0.065, -0.05, h)
            c = mix(c, INK, crease * 0.66 * (np.abs(x) > 0.3) * (y < 0.09) * (h < 0.045))
    return c


def cloth(P, N, dark=0.0):
    c = ramp(N[:, 2] * 0.5 + 0.5, [(0, SEA * 0.86), (0.45, TEAL * 0.93), (1, rgb("#63cfe6"))])
    weave = noise(P, (150, 150, 60), 2) - 0.5
    return c * (1 + 0.12 * weave[:, None]) * (1 - dark)


def brass(N, P):
    t = N[:, 2] * 0.36 + 0.55 + 0.1 * (noise(P, 24, 2) - 0.5)
    return ramp(np.clip(t, 0, 1), BRASS)


def wing(P, N, loc, s):
    """Pale membrane, teal edge, printed circuit. Returns colour and glow."""
    u, v = loc[:, 0] * s / 0.0098 + 122, 131 - loc[:, 1] / 0.0098
    Q = np.column_stack([u, v])
    c = ramp(np.clip((u - 122) / 44, 0, 1), [(0, MID), (0.4, CREAM), (1, rgb("#ffe7a4"))])
    edge = _to_line(Q, np.vstack([shape._quads(shape.WING), shape._quads(shape.WING)[:1]]))
    c = mix(c, TEAL, step(4.0, 2.4, edge))
    path = [np.array(p, float) for p in ([(126, 130), (138, 134), (143, 143), (154, 143)], [(138, 134), (149, 135)])]
    wire = np.minimum(_to_line(Q, path[0]), _to_line(Q, path[1]))
    c = mix(c, CYAN, step(3.4, 1.4, wire) * 0.6)
    line = step(1.15, 0.7, wire)
    dots = np.maximum(step(3.1, 2.5, np.hypot(u - 154, v - 143)), step(2.8, 2.2, np.hypot(u - 149, v - 135)))
    pin = step(1.5, 1.0, np.hypot(u - 154, v - 143))
    c = mix(mix(c, TEAL, np.maximum(line, dots)), rgb("#eaffff"), pin)
    c *= 1 + 0.05 * (noise(P, 30, 2) - 0.5)[:, None]
    glow = 0.55 * step(3.4, 0.8, wire) + 0.35 * step(4.0, 2.4, edge)
    return c, np.clip(glow, 0, 1)


def _to_line(Q, L):
    d = np.full(len(Q), 1e9)
    for a, b in zip(L[:-1], L[1:]):
        ab = b - a
        t = np.clip((Q - a) @ ab / max(ab @ ab, 1e-9), 0, 1)
        d = np.minimum(d, np.linalg.norm(Q - a - t[:, None] * ab, axis=1))
    return d


def paint(canvas):
    """Every part's colour; the atlas's alpha says how much a texel glows (1 none, .5 full)."""
    for part, m in canvas.each():
        P, N, loc, name = canvas.P[m], canvas.N[m], canvas.loc[m], part.name
        glow = np.zeros(len(P))
        light = canvas.light[m].T
        if name == "head":
            under = np.clip((P[:, 2] - 0.47) / 0.1, 0, 1)
            c = head(P, N, loc, (light[0] * (0.72 + 0.28 * under), light[1]))
        elif name == "body":
            # The head and scarf keep the light off the chest and shoulders.
            under = step(0.56, 0.34, P[:, 2]) + step(0.24, 0.4, np.hypot(P[:, 0], P[:, 1]))
            c = body(P, N, loc, (light[0] * (0.5 + 0.5 * np.clip(under, 0, 1)), light[1]))
        elif name[:3] in ("rim", "bri", "cap"):
            c = brass(N, P)
            if name.startswith("rim"):
                c = mix(c, rgb("#5a3714"), step(0.12, 0.0, loc[:, 2]) * 0.6 + step(0.9, 1.0, loc[:, 2]) * 0.55)
        elif name.startswith("glass"):
            t = np.clip(0.5 + 3.6 * (loc[:, 1] * 0.8 - loc[:, 0] * 0.4), 0, 1)
            c = ramp(t, [(0, rgb("#1b8fb8")), (0.5, rgb("#5fe3f7")), (1, rgb("#d9fbff"))])
            q = loc[:, 0] * 0.72 - loc[:, 1] * 0.69
            a = loc[:, 0] * 0.69 + loc[:, 1] * 0.72
            streak = step(0.0125, 0.0085, np.abs(q + 0.028)) * step(0.058, 0.05, np.abs(a))
            streak += 0.7 * step(0.007, 0.004, np.abs(q - 0.002)) * step(0.04, 0.034, np.abs(a - 0.01))
            c = mix(c, np.ones(3), np.clip(streak, 0, 1) * 0.92)
            c = mix(c, rgb("#0f4f6b"), step(0.078, 0.095, np.hypot(loc[:, 0], loc[:, 1])) * 0.7)
            glow += 0.12
        elif name == "strap":
            c = cloth(P, N) * mix(np.ones(3), np.array([0.7, 0.78, 0.82]), step(0.036, 0.046, np.abs(loc[:, 1])))
            stitch = step(0.0035, 0.002, np.abs(np.abs(loc[:, 1]) - 0.032)) * (np.sin(loc[:, 0] * 64) > -0.1)
            c = mix(c, rgb("#a9ecf6"), stitch * 0.75)
        elif name == "buckle":
            c = brass(N, P)
        elif name == "buckleGem":
            c, glow = ramp(N[:, 2] * 0.5 + 0.5, [(0, SEA), (0.6, TEAL), (1, CYAN)]), glow + 0.3
        elif name in ("collar", "kerchief", "kerchiefBack"):
            c = cloth(P, N)
            if name == "collar":
                c *= (0.62 + 0.38 * step(0.06, 0.02, loc[:, 1]))[:, None]
                c *= (1 - 0.12 * step(0.2, 0.9, np.sin(5 * loc[:, 0] + 0.6 + loc[:, 1] * 30)))[:, None]
            else:
                hem = step(0.80, 0.86, np.maximum(np.abs(loc[:, 0]), loc[:, 1] * 0.95))
                c = mix(c, c * 0.72, hem)
        elif name == "bolt":
            c = ramp(np.clip(N[:, 2] * 0.4 + 0.6, 0, 1), [(0, rgb("#b07a20")), (0.5, rgb("#ffcf3f")), (1, rgb("#fff3c0"))])
            glow += 0.45
        elif name.startswith("wing"):
            c, glow = wing(P, N, loc, part.data["side"])
        elif name == "orb":
            t = np.clip(0.5 + 6 * (loc[:, 1] * 0 + (loc[:, 2] - 0.5) * 0.12) + 0.35 * N[:, 2], 0, 1)
            c = ramp(t, [(0, rgb("#1fa7d2")), (0.55, CYAN), (1, np.ones(3))])
            glow += 0.8
        elif name == "nose":
            c = ramp(np.clip(N[:, 2] * 0.5 + 0.5, 0, 1), [(0, INK * 0.55), (0.6, INK * 0.9), (1, rgb("#9a6d3c"))])
        else:
            raise KeyError(f"voltkit paint: no colour for part {name}")
        canvas.color[m] = c
        canvas.alpha[m] = 1 - 0.5 * np.clip(glow, 0, 1)
