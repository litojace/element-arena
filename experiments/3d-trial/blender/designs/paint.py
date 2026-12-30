"""A design's colours, laid on along its real form: the 2D drawing's markings, the coat's own palette."""
import numpy as np

from kit.paint import Noise, mix, ramp, rgb, step
from voltkit import paint as drawn
from voltkit_b import paint as rich

CYAN, TEAL, SEA = rgb("#7ff3ff"), rgb("#27a5c9"), rgb("#1b6f8f")
BLUSH = rgb("#ffa08c")
PAD = rgb("#ffc4b2")
# The way his right palm faces while the arm hangs: in to his side and back.
PALM = np.array([-0.62, 0.78, 0.0])
noise = Noise(5)


class Coat:
    """The colours of one design's fur, and where each lies."""

    def __init__(self, sh):
        self.sh, f = sh, sh.d.fur
        self.light, self.gold, self.deep, self.cream_, self.low, self.mark, self.shade = (
            rgb(c) for c in (f.light, f.gold, f.deep, f.cream, f.cream_low, f.mark, f.shade))
        self.strokes, self.edge = f.strokes, f.edge

    def fur(self, P, N):
        c = ramp(N[:, 2] * 0.5 + 0.5, [(0, self.deep), (0.34, self.gold), (0.72, mix(self.gold, self.light, 0.55)), (1, self.light)])
        s = noise(P, (52, 52, 13), 3) - 0.5
        return c * (1 + 0.16 * self.strokes * s[:, None])

    def cream(self, P, N):
        c = ramp(N[:, 2] * 0.5 + 0.5, [(0, self.low), (0.5, self.cream_), (1, self.cream_)])
        return c * (1 + 0.07 * self.strokes * (noise(P, (52, 52, 13), 2) - 0.5))[:, None]

    def settle(self, c, open_):
        dark = (1 - np.clip(open_, 0, 1)) ** 1.2
        return c * (1 - dark[:, None] * (1 - self.shade) * 0.85)

    def head(self, P, N):
        h, e = self.sh.d.head, self.sh.d.eye
        c, (x, y, z), soft = self.fur(P, N), P.T, self.edge
        ax = np.abs(x)
        # The cream muzzle: two scallops under the eyes meeting over the nose, back along the jaw.
        base = h.nose - 0.056
        top = base + 0.066 * np.exp(-((ax / 0.115) ** 2)) - 0.18 * np.clip(ax - 0.32, 0, 1)
        front = step(0.12, 0.0, y) * step(1.0, 0.86, ax / h.wide * 0.8 + np.clip(y + 0.1, 0, 1))
        c = mix(c, self.cream(P, N), step(soft, -soft, z - top) * front)
        # The stripe from between the eyes, over the crown, to the nape.
        start = e.z + 0.08
        over = np.where(y < 0, step(start, start + 0.02, z), step(0.58, 0.62, z))
        wide = np.where(y < 0, 0.03 + 0.034 * np.clip((z - start) / 0.3, 0, 1) ** 0.7, 0.062 - 0.03 * step(0.95, 0.6, z))
        c = mix(c, mix(self.mark, self.gold, 0.12), step(soft, -soft, ax - wide) * over * 0.86 * (ax < 0.12))
        for s in (1, -1):
            d = np.linalg.norm((P - self._cheek(s)) / [0.095, 0.12, 0.062], axis=1)
            c = mix(c, BLUSH, step(1.0, 0.35, d) * 0.5)
            # Skin turning in towards the eye: a soft warm shade, the same all round.
            o, X, Y, Z = self.sh.sockets[0 if s > 0 else 1]
            q = np.hypot((P - o) @ X / e.wide, (P - o) @ Y / e.tall)
            c = mix(c, c * mix(np.ones(3), self.shade, 0.85), step(1.2, 0.99, q) * (y < -0.1) * self.sh.d.fur.socket)
        for s in (1, -1):
            c = self.ear(c, P, N, s)
        return c

    def lock(self, name, P, N, loc):
        """A lock that stands off the coat: the coat's own colours, combed lines along it, cream at the tip; brows are the stripe's."""
        if name.startswith("brow"):
            return self.mark * 0.72 * np.ones_like(P)
        c = self.fur(P, N) * (1 + 0.16 * (noise(P, (70, 40, 12), 2) - 0.5))[:, None]
        return mix(c, self.cream(P, N), 0.75 * step(0.55, 0.95, loc[:, 0]))

    def _cheek(self, s):
        from kit import wear

        e = self.sh.d.eye
        return wear.on_front(self.sh.head, (e.x + 0.115) * s, e.z - e.tall - 0.03)[0][0]

    def bowl(self, P, N, s):
        """How far out in the bowl of an ear a point is (0 its middle, 1 its edge), and whether it is in one."""
        size = np.array(self.sh.d.ear.size)
        Q = self.sh.ear_place(P, s) / size
        faces = self.sh.ear_place(P - N * 0.01, s) / size - Q
        r = np.hypot(Q[:, 0], Q[:, 2] + 0.02) / self.sh.d.ear.dish
        return r, (r < 1.3) & (Q[:, 1] < 0.5) & (Q[:, 1] > -1.3) & (faces[:, 1] > -0.02)

    def ear(self, c, P, N, s):
        r, near = self.bowl(P, N, s)
        inner = ramp(np.clip(r, 0, 1), [(0, CYAN), (0.3, mix(CYAN, self.cream_, 0.12)), (0.72, mix(self.cream_, CYAN, 0.08)), (1, self.cream_)])
        own = step(-0.004, 0.012, self.sh.skull(P))  # the ear, not the head it grows from
        return mix(c, inner, step(0.99, 0.94, r) * near * own)

    def body(self, P, N):
        c, (x, y, z), soft = self.fur(P, N), P.T, self.edge
        w, _, h = self.sh.d.belly
        d = np.hypot(x / (w * 0.7), (z - 0.265) / (h * 0.88))
        # Never over an arm, nor onto a leg: there it ends along the crease, in one clean curve.
        leg = np.minimum(self.sh.leg(P, 1), self.sh.leg(P, -1)) - self.sh.torso(P)
        c = mix(c, self.cream(P, N), step(1 + soft * 5, 1 - soft * 5, d) * step(-0.08, -0.13, y) * step(0.004 - soft, 0.004 + soft, leg))
        t, on = self.sh.along_tail(P)
        c = np.where(on[:, None], mix(c, self.cream(P, N), 0.8 * step(0.5, 0.95, t)), c)
        for at in (0.42, 0.63, 0.84):
            c = mix(c, mix(self.mark, self.gold, 0.15), step(0.036 + soft, 0.036 - soft, np.abs(t - at)) * on * 0.82)
        back = step(soft, -soft, np.abs(x) - 0.034) * step(0.06, 0.1, y) * (z > 0.3) * ~on
        c = mix(c, mix(self.mark, self.gold, 0.15), back * 0.8)
        for s in (1, -1):
            c = self.creases(c, P, s)
        return c

    def creases(self, c, P, s):
        """Two short lines on each foot, and two on the end of each mitt."""
        l, line = self.sh.d.limbs, self.mark * 0.62
        x, y, z = P.T
        if l.toes:
            c = self.toe_lines(c, P * [s, 1, 1] - [l.apart, 0, 0])
        for off in () if l.toes else (-0.045, 0.045):
            toe = step(0.009, 0.0045, np.abs(x - (l.apart + off) * s)) * step(-0.15, -0.175, y) * step(0.085, 0.07, z)
            c = mix(c, line, toe * 0.8)
        Q, way = self.sh.hanging_hand(P * [s, 1, 1])
        a, b = Q @ way, Q @ np.array([-0.35, -0.9, 0.0])
        on = step(1.12, 1.04, np.linalg.norm(Q - way * 0.018, axis=1) / l.mitt)  # the mitt, not the leg behind it
        if l.fingers:
            return self.pads(self.finger_lines(c, Q, way), P, Q, way, s)
        for off in (-0.03, 0.03):
            # Seen from in front: the lines run up from the mitt's end.
            u = Q[:, 0] - off - 0.01
            crease = step(0.0085, 0.004, np.abs(u)) * step(0.03, 0.05, a) * step(0.02, 0.045, b)
            c = mix(c, line, crease * on * 0.75)
        return c

    def toe_lines(self, c, Q):
        """The grooves between his toes: a pen stroke each, wide in front and running out on top of the foot."""
        x, y, z = Q.T
        end = np.clip((0.092 - z) / 0.05, 0, 1) * np.clip((-0.13 - y) / 0.03, 0, 1)
        for off in (-self.sh.d.limbs.toes[1] / 2, self.sh.d.limbs.toes[1] / 2):
            wide = 0.0062 * end**0.7
            c = mix(c, self.mark * 0.7, step(wide + 0.0015, wide - 0.0015, np.abs(x - off)) * (end > 0.02) * 0.75)
        return c

    def finger_lines(self, c, Q, way):
        """The two grooves between his fingers, a pen stroke each, wide at their ends and running out at the knuckles."""
        l = self.sh.d.limbs
        u, a = Q @ self.sh.across(way), Q @ way
        near = np.linalg.norm(Q - way * 0.05, axis=1) < l.mitt + l.fingers[2]
        for off in (-l.fingers[1] / 2, l.fingers[1] / 2):
            end = np.clip((a - 0.045) / 0.045, 0, 1)
            wide = 0.0055 * end**0.7
            c = mix(c, self.mark * 0.7, step(wide + 0.0015, wide - 0.0015, np.abs(u - off * (0.8 + a * 2.4))) * (end > 0.02) * near * 0.75)
        return c

    def pads(self, c, P, Q, way, s):
        """Soft pink cushions: one in the palm and under each foot, one at the end of every finger and toe."""
        l = self.sh.d.limbs
        u, a = Q @ self.sh.across(way), Q @ way
        near = (np.linalg.norm(Q - way * 0.05, axis=1) < l.mitt + l.fingers[2]) * step(0.02, 0.035, Q @ PALM)
        c = mix(c, PAD, step(1.08, 0.92, np.hypot(u / 0.04, (a - 0.022) / 0.031)) * near)
        x, y, z = (P * [s, 1, 1] - [l.apart, 0, 0]).T
        under = step(0.03, 0.016, z)
        c = mix(c, PAD, step(1.08, 0.92, np.hypot(x / 0.062, (y + 0.06) / 0.05)) * under)
        for i in (-1, 0, 1):
            c = mix(c, PAD, step(1.12, 0.9, np.hypot(u - l.fingers[1] * 1.18 * i, a - 0.088 + 0.01 * abs(i)) / 0.018) * near)
            c = mix(c, PAD, step(1.12, 0.9, np.hypot(x - l.toes[1] * i, y + 0.172 - 0.014 * abs(i)) / 0.024) * under)
        return c


# ── what he wears ──
def cloth(kind, P, N, loc, turn=None):
    """Teal cloth: smooth, a fine twill, or thick yarn. loc: (round, across -1..1 or along, row)."""
    c = ramp(N[:, 2] * 0.5 + 0.5, [(0, mix(SEA, TEAL, 0.35)), (0.45, TEAL * 1.06), (1, rgb("#6fd8ee"))])
    if kind == "smooth":
        return c * (1 + 0.05 * (noise(P, 60, 2) - 0.5))[:, None]
    if kind == "twill":
        weave = np.sin(P @ [310, 160, 330]) * 0.5 + np.sin(P @ [-310, 160, 330]) * 0.5
        return c * (1 + 0.07 * weave[:, None])
    if kind == "knit":
        return knit(c, *(turn if turn is not None else (P[:, 0] * 34, P[:, 2] * 30)))
    raise KeyError(f"designs paint: no cloth of the kind {kind}")


def knit(c, u, v):
    """Plain stitches: columns of little V's, each of two fat threads lit along its middle."""
    a = u - np.floor(u) - 0.5  # across a column
    b = v + 0.95 * np.abs(a)  # the threads lean to the middle
    b = b - np.floor(b) - 0.5
    thread = np.clip(1 - (np.abs(np.abs(a) - 0.25) / 0.27) ** 2.4, 0, 1) * np.clip(1 - (np.abs(b) / 0.5) ** 2.6, 0, 1)
    ply = 0.5 + 0.5 * np.sin((b * 2.2 + np.abs(a) * 3.2) * 6.28)
    k = 0.5 + 0.62 * thread + 0.08 * (ply - 0.5) * thread
    return mix(c * k[:, None], rgb("#8fe3f2"), step(0.75, 1.0, thread) * 0.16)


def printed_wing(P, N, loc, s):
    return drawn.wing(P, N, loc, s)


def _glass(loc, k):
    """Goggle glass, from deep to pale with a streak of sky; loc is measured at size k."""
    q = loc / [k * 1.42, k * 1.42, 1]
    return rich.glass(q)


def worn(sh, name, part, P, N, loc):
    """(colour, glow) of a thing he wears."""
    d, none = sh.d, np.zeros(len(P))
    k = d.goggles.size
    if name.startswith("pad"):
        c = rich.leather(P, N, rgb("#7a4526"))
        a = np.arctan2(loc[:, 1], loc[:, 0])
        stitch = step(0.07, 0.03, np.abs(loc[:, 2] - 0.58)) * (np.sin(a * 26) > -0.2)
        return mix(c, rgb("#f1d3a0"), stitch * 0.9), none
    if name == "strap":
        across = np.abs(loc[:, 1])
        c = cloth("smooth", P, N, loc) if d.cloth == "smooth" else rich.leather(P, N, rgb("#2193b8"))
        c = mix(c, c * 0.72, step(0.78, 0.98, across))
        stitch = step(0.07, 0.035, np.abs(across - 0.66)) * (np.sin(loc[:, 0] * 58) > -0.15)
        return mix(c, rgb("#c9f5fb"), stitch * 0.85), none
    if name.startswith("glass"):
        return _glass(loc, k), none + 0.12
    if name == "buckleGem":
        return ramp(N[:, 2] * 0.5 + 0.5, [(0, SEA), (0.6, TEAL), (1, CYAN)]), none + 0.3
    if name.startswith(("rim", "bridge", "screw", "buckle", "cap")):
        c = rich.brass(P, N)
        return (mix(c, rgb("#4f2e10"), step(0.9, 1.0, loc[:, 2]) * 0.6) if name.startswith("rim") else c), none
    if name.startswith("collar"):
        c = cloth(d.cloth, P, N, loc, (loc[:, 0] * 34 / 6.283 * 1.0, loc[:, 1] * 2.1))
        c = c * (0.7 + 0.3 * step(-1.0, -0.2, loc[:, 1]))[:, None]
        return mix(c, c * 0.76, step(0.4, 0.95, np.sin(4 * loc[:, 0] + 0.6 + 1.9 * int(name[-1]) + 3.4)) * 0.5), none
    if name.startswith(("kerchief", "streamer")):
        long = name.startswith("streamer")
        c = cloth(d.cloth, P, N, loc, (loc[:, 0] * 2.4, loc[:, 1] * (11 if long else 7)))
        hem = np.maximum(np.abs(loc[:, 0]), loc[:, 1] if long else 0.0)
        line = step(0.78, 0.81, hem) * step(0.92, 0.89, hem)
        return mix(c, rgb("#d9fbff"), line * (0.8 if d.cloth == "twill" else 0.0)) * (1 - 0.25 * step(0.92, 1.0, hem) * (d.cloth == "smooth"))[:, None], none
    if name == "bolt":
        return ramp(np.clip(N[:, 2] * 0.4 + 0.6, 0, 1), [(0, rgb("#b8741c")), (0.5, rgb("#ffcf3f")), (1, rgb("#fff6cd"))]), none + 0.42
    if name.startswith("wing"):
        return printed_wing(P, N, loc, part.data["side"])
    if name == "membraneCape":
        return rich.membrane(np.column_stack([(loc[:, 0] + 1) * 2, loc[:, 1], loc[:, 2]]))
    if name.startswith("membrane"):
        return rich.membrane(loc)
    if name.startswith("rib"):
        return mix(rgb("#c98232"), TEAL, step(0.55, 1.0, loc[:, 0])), none
    if name == "orb":
        return ramp(np.clip(0.35 + 0.6 * N[:, 2], 0, 1), [(0, rgb("#12a0cf")), (0.5, CYAN), (1, np.ones(3))]), none + 0.85
    if name == "nose":
        return ramp(N[:, 2] * 0.5 + 0.5, [(0, rgb("#3a2010")), (0.6, rgb("#6a4320")), (1, rgb("#a87848"))]), none
    raise KeyError(f"designs paint: no colour for part {name}")


def paint(canvas, sh):
    """Every part's colour; the atlas's alpha says how much a texel glows (1 none, .5 full)."""
    coat = Coat(sh)
    for part, m in canvas.each():
        P, N, loc, name = canvas.P[m], canvas.N[m], canvas.loc[m], part.name
        glow, open_ = np.zeros(len(P)), canvas.light[m][:, 0]
        if name == "head":
            under = np.clip((P[:, 2] - 0.5) / 0.1, 0, 1)
            c = coat.settle(coat.head(P, N), open_ * (0.75 + 0.25 * under))
            for s in (1, -1):
                r, near = coat.bowl(P, N, s)
                glow += step(1.0, 0.25, r) * near * 0.6  # wide enough to lift the shade the rim throws in
        elif name == "body":
            # The head and scarf keep the light off the chest and shoulders.
            clear = np.clip(step(0.54, 0.34, P[:, 2]) + step(0.24, 0.4, np.hypot(P[:, 0], P[:, 1])), 0, 1)
            if sh.d.bones:  # arms and legs move away from what they shade
                open_ = 0.6 + 0.4 * open_
            c = coat.settle(coat.body(P, N), open_ * (0.55 + 0.45 * clear))
        elif name.startswith("fluff"):
            c = coat.head(P, N)
        elif name.startswith(("tuft", "brow")):
            c = coat.lock(name, P, N, loc)
        else:
            c, glow = worn(sh, name, part, P, N, loc)
        canvas.color[m] = c
        canvas.alpha[m] = 1 - 0.5 * np.clip(glow, 0, 1)
