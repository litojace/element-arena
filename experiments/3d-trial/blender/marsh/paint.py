"""Lily Marsh's materials, in the 2D court's own colours (courts/lily-marsh.ts)."""
import numpy as np

from kit.paint import Noise, mix, ramp, rgb, step
from . import shape

noise = Noise(33)
STONE = [rgb(h) for h in ("#5b6457", "#7d8874", "#a2ad97", "#c9d1bb")]
BARK = [rgb(h) for h in ("#3a2716", "#5e4229", "#876240", "#b48d5d")]
WOOD = [rgb(h) for h in ("#6b4a2c", "#94693f", "#bd9058", "#e0bb83")]
EARTH = [rgb(h) for h in ("#4b3522", "#6b4d30", "#8d6b43", "#ad8b5c")]
MOSS = [rgb(h) for h in ("#3f6029", "#577d33", "#78993f", "#9cb354")]
LEAF = [rgb(h) for h in ("#3a672b", "#557f33", "#7fa03f", "#aebd58")]
GRASS = [rgb(h) for h in ("#456e30", "#5f8a38", "#8aa948")]
SACK = [rgb(h) for h in ("#9a7442", "#cda366", "#eccb8d", "#fff0c4")]


def four(t, c):
    return ramp(np.clip(t, 0, 1), [(i / (len(c) - 1), v) for i, v in enumerate(c)])


def lit(c, open_, bend, shade=rgb("#6d5a66"), edge=0.16):
    """Occlusion towards a dusky tone; worn edges catch the light, grooves keep dirt."""
    dark = (1 - np.clip(open_, 0, 1)) ** 1.05
    c = c * (1 - dark[:, None] * (1 - shade))
    return c * (1 + edge * np.clip(bend / 9, -1.2, 1))[:, None]


def moss_on(c, P, N, open_, much=0.62, scale=2.2):
    w = N[:, 2] + 0.9 * (noise(P, scale, 3) - 0.5)
    m = step(much, much + 0.16, w)
    tuft = noise(P, 26, 2)
    return mix(c, four(0.12 + 0.75 * tuft + 0.25 * (N[:, 2] - 0.5), MOSS) * (0.65 + 0.35 * open_[:, None]), m)


def stone(P, N, open_, bend, moss=0.62):
    t = 0.42 + 0.7 * (noise(P, 2.6, 4) - 0.5) + 0.26 * N[:, 2]
    c = four(t, STONE)
    c = c * (1 + 0.16 * (noise(P, 34, 2) - 0.5))[:, None]
    fleck = step(0.74, 0.8, noise(P, 17, 2))
    c = mix(c, c * 1.14, fleck)
    return moss_on(lit(c, open_, bend), P, N, open_, moss)


def bark(P, N, open_, bend, along):
    """along: the coordinate the grain runs with, and the angle across it."""
    s, a = along
    Q = np.column_stack([s * 1.4, np.cos(a) * 7, np.sin(a) * 7])
    t = 0.45 + 0.9 * (noise(Q, 1.0, 4) - 0.5) + np.clip(bend / 22, -0.5, 0.4)
    c = four(t, BARK)
    c = c * (1 + 0.2 * (noise(Q * [6, 3, 3], 1.0, 2) - 0.5))[:, None]
    return lit(c, open_, bend, edge=0.2)


def wood(u, v, seed, wide):
    """Grain along v, with knots and dark ends."""
    w = u / wide
    Q = np.column_stack([u * 26, v * 1.3 + seed * 3.7, np.full(len(u), seed * 1.9)])
    t = 0.5 + 0.8 * (noise(Q, 1.0, 3) - 0.5) + 0.12 * np.sin(seed * 7)
    knot = np.hypot(u - wide * 0.4 * np.sin(seed * 5), (v - 0.3 * np.sin(seed * 3)) * 0.45)
    ring = 0.5 + 0.5 * np.sin(knot * 260)
    t = t - 0.3 * ring * step(0.07, 0.02, knot)
    c = four(t, WOOD)
    return c * (1 - 0.35 * step(0.78, 1.0, np.abs(w)))[:, None]


def paint(canvas):
    for part, m in canvas.each():
        P, N, loc, name = canvas.P[m], canvas.N[m], canvas.loc[m], part.name
        open_, bend = canvas.light[m].T
        x, y, z = P.T
        base = name.rstrip("0123456789")
        # Things darken where they meet the ground.
        foot = 0.62 + 0.38 * step(-0.02, 0.28, z)
        if name == "log":
            r = np.hypot(y, z - shape.LOG_Z)
            a = np.arctan2(z - shape.LOG_Z, y)
            c = bark(P, N, open_, bend, (x, a))
            cut = step(0.55, 0.8, np.abs(N[:, 0])) * (np.abs(x) > 1.45) * (r > 0.38)
            rings = 0.5 + 0.5 * np.sin(r * 150 + 3 * noise(P, 3, 2))
            c = mix(c, lit(four(0.55 + 0.35 * rings - 0.4 * step(0.6, 0.68, r), WOOD), open_, bend), cut)
            stub = step(0.03, 0.0, np.linalg.norm(P - [0.89, -0.78, 1.35], axis=1) - 0.13)
            c = mix(c, four(0.55 + 0.3 * np.sin(np.linalg.norm(P - [0.85, -0.72, 1.3], axis=1) * 170), WOOD), stub * 0.8)
            c = mix(c, rgb("#24170d"), step(0.47, 0.4, r) * 0.55 * step(1.75, 1.2, np.abs(x)))
            c = moss_on(c, P, N, open_, 0.8, 1.7)
            c = c * foot[:, None]
        elif name in ("plinth", "frog"):
            c = stone(P, N, open_, bend, 0.86 if name == "frog" else 0.98)
            if name == "plinth":
                c = mix(c, c * rgb("#b9d59a") * 1.25, step(0.27, 0.3, z) * 0.6)
                c = c * foot[:, None]
            else:
                q = z - shape.FROG
                smile = step(0.02, 0.011, np.abs(q - 0.79 - 0.55 * x**2)) * step(0.39, 0.36, np.abs(x)) * (y < -0.1)
                shut = step(0.019, 0.011, np.abs(q - 1.09 + 3.2 * (np.abs(x) - 0.27) ** 2)) * step(0.105, 0.09, np.abs(np.abs(x) - 0.27)) * (y < -0.1)
                c = mix(c, rgb("#2f3730"), np.maximum(smile, shut) * 0.9)
                blush = step(0.13, 0.03, np.hypot(np.abs(x) - 0.38, (q - 0.8) * 1.2)) * (y < -0.1)
                c = mix(c, rgb("#e79a86"), blush * 0.55)
                belly = step(0.31, 0.2, np.hypot(x * 1.1, (q - 0.42) * 0.8)) * (y < -0.2)
                c = mix(c, c * 1.16, belly)
        elif base[:4] == "rock" or name == "step":
            c = stone(P, N, open_, bend, 0.9 if name != "step" else 1.12)
            c = c * (0.7 + 0.3 * step(-0.05, 0.16, z))[:, None]
        elif name == "trunk":
            c = moss_on(bark(P, N, open_, bend, (z, np.arctan2(y, x))), P, N, open_, 0.66) * foot[:, None]
        elif name == "crown":
            dab = noise(P, (9, 9, 6), 2)
            c = four(0.2 + 0.4 * dab + 0.42 * N[:, 2] + 0.12 * (z - 3.4), LEAF)
            c = lit(c, open_, bend, rgb("#4e6a4a"), 0.1)
        elif name == "bank":
            c = bank(P, N, open_, bend)
        elif base == "stem":
            c = mix(rgb("#fff4dc") * np.ones((len(P), 1)), rgb("#d9b98d"), 1 - loc[:, 2])
        elif base == "cap":
            c = ramp(loc[:, 2], [(0, rgb("#f3dcbc")), (0.14, rgb("#e9c9a2")), (0.2, rgb("#b8271f")), (0.6, rgb("#e2402e")), (1, rgb("#ff7a55"))])
            top = np.hypot(loc[:, 0], loc[:, 1]).max()
            for i, (d, a) in enumerate(((0.0, 0), (0.58, 0.5), (0.6, 1.8), (0.55, 3.0), (0.62, 4.2), (0.57, 5.4))):
                spot = np.hypot(loc[:, 0] - top * d * np.cos(a), loc[:, 1] - top * d * np.sin(a))
                c = mix(c, rgb("#fff6e2"), step(0.17 * top, 0.13 * top, spot) * (loc[:, 2] > 0.3))
        elif base == "shelf":
            r = np.hypot(loc[:, 0], loc[:, 1])
            c = ramp(r / r.max(), [(0, rgb("#a9692f")), (0.55, rgb("#d99a4d")), (0.8, rgb("#f0c27c")), (1, rgb("#fff0cf"))])
        elif base in ("plank", "plankBeam", "foot"):
            wide = {"plank": 0.15, "plankBeam": 0.06, "foot": 0.085}[base]
            u, v = (loc[:, 0], loc[:, 1]) if base == "plank" else (loc[:, 1], loc[:, 0])
            c = wood(u, v, part.data["seed"], wide)
            if base == "plank":
                for s in (-0.4, 0.4):
                    nail = np.hypot(u, v - s)
                    c = mix(c, rgb("#4a4238"), step(0.02, 0.014, nail))
                c = moss_on(c, P, N, open_, 1.22, 1.6)
            c = c * (0.8 + 0.2 * step(-0.3, 0.5, N[:, 2]))[:, None]
        elif name == "sack":
            c = sack(P, N, open_, bend)
        elif name in ("arms", "post"):
            c = wood(loc[:, 1] + 0.05, loc[:, 2] * 1.2, 41, 0.12)
        elif name == "rope":
            t = np.arctan2(loc[:, 1], loc[:, 0])
            c = four(0.5 + 0.4 * np.sin(t * 26 + loc[:, 2] * 12), [rgb("#8a5a2c"), rgb("#c98f4c"), rgb("#f2cd8a")])
        elif name == "pot":
            c = ramp(np.clip(N[:, 2] * 0.45 + 0.5, 0, 1), [(0, rgb("#56616f")), (0.5, rgb("#93a2b0")), (1, rgb("#d9e4ea"))])
            c = c * (1 + 0.14 * (noise(P, 9, 3) - 0.5))[:, None]
            c = mix(c, rgb("#c0432f"), step(0.86, 0.9, loc[:, 2]))
            c = mix(c, c * 0.6, step(0.045, 0.02, np.abs(loc[:, 2] - 0.3)) * 0.5)
        else:
            raise KeyError(f"marsh paint: no colour for part {name}")
        canvas.color[m] = c


def bank(P, N, open_, bend):
    Q = shape._round(P, 1.0)
    z = P[:, 2]
    t = 0.45 + 0.8 * (noise(Q * [1, 1, 3.2], 1.6, 4) - 0.5) + 0.25 * (z - 0.5)
    c = four(t, EARTH)
    c = c * (1 + 0.22 * (noise(Q, 22, 2) - 0.5))[:, None]
    d = shape.bank_marks(P[:, 0], z)
    c = mix(c, four(0.45 + 0.6 * (noise(Q, 5, 3) - 0.5) + 0.2 * N[:, 2], STONE), step(1.0, 0.93, d["stone"]))
    c = mix(c, four(0.6 + 0.6 * (noise(Q * [9, 1, 2], 2, 2) - 0.5), BARK), step(1.05, 0.8, d["root"]) * step(1.04, 0.98, z))
    c = lit(c, open_, bend, rgb("#5e4a55"), 0.14)
    c = c * (0.7 + 0.3 * step(-0.05, 0.3, z))[:, None]
    # Turf over the top, hanging down in tongues.
    lip = z - (0.97 - 0.2 * noise(Q * [1, 1, 0], 3.2, 2) - 0.12 * noise(Q * [1, 1, 0], 13, 1))
    g = four(0.3 + 0.6 * noise(Q, (9, 9, 4), 3), GRASS) * (0.62 + 0.38 * step(0.0, 0.16, lip))[:, None]
    return mix(c, g, step(-0.012, 0.012, lip))


def sack(P, N, open_, bend):
    x, y, z = P.T
    a = np.arctan2(x, -y)
    weave = 0.5 + 0.25 * np.sin(a * 95) + 0.25 * np.sin(z * 260)
    c = four(0.36 + 0.24 * weave + 0.34 * N[:, 2] + 0.3 * (noise(P, 3, 3) - 0.5), SACK)
    c = lit(c, open_, bend, rgb("#a07050"), 0.2)
    front = y < 0
    # A painted target on the belly.
    d = np.hypot(x, z - 0.72) + 0.012 * (noise(P, 20, 2) - 0.5)
    for r, col in ((0.235, "#d8402f"), (0.17, "#fff4da"), (0.105, "#d8402f"), (0.045, "#ffd65b")):
        c = mix(c, rgb(col) * (0.86 + 0.16 * weave)[:, None], step(r, r - 0.008, d) * front * 0.94)
    # Stitched face: two button eyes, one crossed, and a wobbly smile.
    ink = rgb("#4a2c18")
    e = np.hypot(x - 0.125, (z - 1.42) * 0.95)
    c = mix(c, ink, step(0.052, 0.044, e) * front)
    c = mix(c, rgb("#fff4da"), step(0.018, 0.012, np.hypot(x - 0.112, z - 1.437)) * front)
    u, v = x + 0.125, z - 1.42
    cross = np.minimum(np.abs(u - v), np.abs(u + v)) / 1.414
    c = mix(c, ink, step(0.014, 0.009, cross) * (np.maximum(np.abs(u), np.abs(v)) < 0.045) * front)
    s = np.abs(z - 1.315 - 1.4 * x * x + 0.004 * np.sin(x * 60))
    c = mix(c, ink, step(0.012, 0.007, s) * (np.abs(x) < 0.115) * front)
    for sx in (-0.085, -0.03, 0.03, 0.085):
        c = mix(c, ink, step(0.008, 0.004, np.abs(x - sx)) * (s < 0.028) * front)
    for sgn in (1, -1):
        c = mix(c, rgb("#f08a6c"), step(0.062, 0.02, np.hypot(x - 0.205 * sgn, z - 1.335)) * front * 0.6)
    patch = (np.maximum(np.abs(x + 0.2), np.abs(z - 0.5)) < 0.075) & front
    return np.where(patch[:, None], rgb("#5f9fb8") * (0.75 + 0.3 * weave)[:, None], c)
