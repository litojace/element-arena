"""One design's body as distance shapes: a big round head on a short, soft body."""
import numpy as np

from kit import mesh, sdf, wear
from kit.lens import Lens
from kit.sdf import vec
from kit.skin import soften

from .hand import Hand

MIRROR = vec(-1, 1, 1)


class Shape:
    def __init__(self, design):
        self.d = d = design
        self.tail = mesh.smooth_line(np.column_stack([d.tail.line, d.tail.fat]), 5, closed=False)
        l = d.limbs
        self.shoulder = np.array(l.shoulder)
        self.arm_way = self._arm_way(l.spread or l.hang)
        self.wrist = self.shoulder + self.arm_way * l.long
        self.hand = Hand(d, self._arm_way(l.hang)) if l.fingers else None
        self.sockets = [self._socket(s) for s in (1, -1)]
        P, N = wear.on_front(self._face, d.head.mouth[0], d.head.mouth[1])
        self.mouth_at = P[0], N[0]

    def _arm_way(self, below):
        """The way his right arm points, that many degrees below level."""
        a = np.radians(below)
        way = vec(np.cos(a), -self.d.limbs.ahead, -np.sin(a))
        return way / np.linalg.norm(way)

    def hanging_hand(self, P):
        """Points near his right hand, from its wrist, as they lie when the arm hangs; and the way it hangs."""
        l = self.d.limbs
        Q = P - self.wrist
        if l.spread:
            a = np.radians(l.hang - l.spread)
            Q = np.column_stack([Q[:, 0] * np.cos(a) + Q[:, 2] * np.sin(a), Q[:, 1], Q[:, 2] * np.cos(a) - Q[:, 0] * np.sin(a)])
        return Q, self._arm_way(l.hang)

    def in_hand(self, P):
        """Points near his right hand in that hand's own frame (hand.py)."""
        return self.hand.local(self.hanging_hand(P)[0])

    def from_hand(self, q):
        """And one of its points back to where it was sculpted."""
        l = self.d.limbs
        x, y, z = self.hand.world(q)
        a = np.radians(l.hang - l.spread) if l.spread else 0
        return self.wrist + vec(x * np.cos(a) - z * np.sin(a), y, z * np.cos(a) + x * np.sin(a))

    # ── the head ──
    def skull(self, P):
        h = self.d.head
        z = P[:, 2] - h.at
        t = np.clip(z / 0.36 + 0.5, 0, 1)
        half = h.down + (h.up - h.down) * t * t * (3 - 2 * t)
        r = np.column_stack([np.full(len(P), h.wide), np.full(len(P), h.deep), half])
        d = sdf.superellipsoid(P, vec(0, 0, h.at), r, h.power)
        if h.bridge:
            y, mid, *r = h.bridge
            d = sdf.join(d, sdf.superellipsoid(P, vec(0, y, mid), vec(*r)), 0.14)
        return d

    def _face(self, P):
        """The head before eyes and mouth are let into it."""
        h = self.d.head
        d = self.skull(P)
        for s in (1, -1):
            d = sdf.join(d, sdf.superellipsoid(P, vec(h.cheek[0] * s, *h.cheek[1:3]), vec(*h.cheek[3:])), 0.12)
        z, *r = h.muzzle
        d = sdf.join(d, sdf.superellipsoid(P, vec(0, -h.deep * 0.9, z), vec(*r), h.blunt), 0.13 if not h.bridge else 0.09)
        return self._temples(P, self._orbits(P, d))

    def _socket(self, s):
        """An eye's own axes: (middle, right, up, out)."""
        e = self.d.eye
        if e.turn:
            a = np.radians(e.turn)
            fr = wear.frame_on(vec(e.x * s, e.y, e.z), vec(np.sin(a) * s, -np.cos(a), 0.06))
        else:
            P, N = wear.on_front(self._face, e.x * s, e.z)
            fr = wear.frame_on(P[0], N[0] * vec(1, 1, 0.85))
        return (fr[0] - fr[3] * e.sink, *fr[1:])

    def _orbits(self, P, d):
        """Shallow bowls the eyes lie in: brow above, cheek below, bridge beside, all a little nearer than the eye."""
        e = self.d.eye
        for s, (o, X, Y, Z) in zip((1, -1), self.sockets) if e.turn else ():
            Q = (P - o) @ np.column_stack([X, Y, Z])
            # Flat under the whole eye, so that its rim lies on skin all the way round; wider on the temple's side.
            d = sdf.carve(d, sdf.superellipsoid(Q, vec(0.03 * s, 0, 0.144), vec(e.wide * 1.24, e.tall * 1.2, 0.15), 4), 0.035)
        return d

    def _temples(self, P, d):
        """Beyond the outer side of each eye the face swells a little past it: no eye is ever his outline."""
        for s in (1, -1) if self.d.eye.temple else ():
            x, *at = self.d.eye.temple
            d = sdf.join(d, sdf.superellipsoid(P, vec(x * s, *at[:2]), vec(*at[2:])), 0.07)
        return d

    def head(self, P):
        d, e = self._face(P), self.d.eye
        for o, X, Y, Z in self.sockets:
            Q = (P - o) @ np.column_stack([X, Y, Z])
            d = sdf.carve(d, sdf.superellipsoid(Q, vec(0, 0, 0.012), vec(e.wide + 0.002, e.tall + 0.002, 0.036), 2.6), 0.014)
        o, n = self.mouth_at
        _, _, wide, tall = self.d.head.mouth
        dent = self.d.head.dent
        d = sdf.carve(d, sdf.superellipsoid(P, o + vec(0, 0, -0.012), vec(wide * 0.62, dent, tall * 0.55), 2.2), 0.03)
        return np.minimum(d, 9)

    def ear_place(self, P, s):
        """Points in an ear's own axes: right, away from us, up."""
        e = self.d.ear
        c = vec(e.at[0] * s, *e.at[1:])
        return sdf.rotate(P, c, (0, 0, 1), e.turn * s) - c

    def ear(self, P, s):
        e = self.d.ear
        Q, r = self.ear_place(P, s), vec(*e.size)
        disc = sdf.superellipsoid(Q, vec(0, 0, 0), r, 2.15)
        dish = sdf.superellipsoid(Q, vec(0, -r[1] * e.shallow, -0.006), r * [e.dish, 1.12, e.dish], 2.0)
        return sdf.carve(disc, dish, 0.05)

    def head_and_ears(self, P):
        return self._with_ears(P, self.head(P))

    def smooth_head(self, P):
        """The same before eyes and mouth are let in: what light falls on, so their sockets leave no stains."""
        return self._with_ears(P, self._face(P))

    def lids(self, P):
        """For each eye: how far a point lies from its middle (1 its rim), and the way skin over it would face."""
        e = self.d.eye
        for o, X, Y, Z in self.sockets:
            q = np.column_stack([(P - o) @ X / e.wide, (P - o) @ Y / e.tall])
            far = np.where(np.abs((P - o) @ Z) < 0.15, np.hypot(*q.T), 9)
            N = Z + 0.2 * (np.clip(q[:, :1], -1, 1) * X + np.clip(q[:, 1:], -1, 1) * Y)
            yield far, N / np.linalg.norm(N, axis=1)[:, None]

    def _with_ears(self, P, d):
        for s in (1, -1):
            d = sdf.join(d, self.ear(P, s), 0.055)
        return d

    # ── the body ──
    def torso(self, P):
        w, y, h = self.d.belly
        d = sdf.superellipsoid(P, vec(0, -0.005, 0.288), vec(w, y, h), 2.15)
        return sdf.join(d, sdf.superellipsoid(P, vec(0, 0.01, 0.455), vec(0.19, 0.16, 0.14)), 0.14)

    def _arm(self, P, s):
        l, m = self.d.limbs, vec(s, 1, 1)
        arm = sdf.cone(P, self.shoulder * m, self.wrist * m, l.arm, l.arm * 1.04)
        if self.hand:
            return sdf.join(arm, self.hand.shape(self.in_hand(P * m)), 0.035)
        return sdf.join(arm, sdf.superellipsoid(P, (self.wrist + self.arm_way * 0.018) * m, np.full(3, l.mitt)), 0.05)

    def toe(self, i):
        """Where the middle of a right toe is: -1 the inner one, 1 the outer."""
        l = self.d.limbs
        thick, apart, out = l.toes
        return vec(l.apart + (apart + 0.004) * i, -0.05 - l.foot[1] * 0.72 - out + 0.02 * abs(i), thick)

    def _paw(self, P, s):
        """A round foot: a heel, a broad soft ball in front of it, and three toes."""
        l = self.d.limbs
        w, long, high = l.foot
        heel = sdf.superellipsoid(P, vec(l.apart * s, 0.012, high * 0.8), vec(w * 0.76, 0.095, high))
        d = sdf.join(heel, sdf.superellipsoid(P, vec(l.apart * s, -0.05 - long * 0.42, high * 0.68), vec(w, long * 0.66, high * 0.8)), 0.06)
        for i in (-1, 0, 1):
            tip = self.toe(i) * [s, 1, 1]
            d = sdf.join(d, sdf.cone(P, tip + vec(0, 0.06, 0.006), tip, l.toes[0], l.toes[0]), 0.008)
        return d

    def leg(self, P, s):
        l = self.d.limbs
        foot = self._paw(P, s) if l.toes else sdf.superellipsoid(P, vec(l.apart * s, -0.05, l.foot[2] * 0.85), vec(*l.foot), 2.35)
        leg = sdf.join(foot, sdf.superellipsoid(P, vec((l.apart - 0.006) * s, 0.0, 0.16), vec(0.122, 0.135, 0.125)), 0.08)
        return sdf.keep(leg, -P[:, 2] + 0.001, 0.03)

    def body(self, P):
        d = self.torso(P)
        for s in (1, -1):
            d = sdf.join(sdf.join(d, self.leg(P, s), 0.055), self._arm(P, s), self.d.limbs.seam)
        return sdf.join(d, sdf.tube(P, self.tail[:, :3], self.tail[:, 3], 0.03), 0.08)

    def _lens(self):
        """Hands and forefeet get finer skin than the rest of him, for their fingers and toes."""
        if not self.hand:
            return None
        palm, toes = self.from_hand(vec(0, 0.07, 0)), self.toe(0) + vec(0, 0.02, 0)
        return Lens([(at * [s, 1, 1], 0.075, self.d.limbs.finer) for at in (palm, toes) for s in (1, -1)])

    def along_tail(self, P):
        """How far along the tail each point is, 0..1, and whether it is on it."""
        line = self.tail
        D = np.linalg.norm(P[:, None] - line[None, :, :3], axis=2)
        k = np.clip(np.argmin(D / line[None, :, 3], axis=1), 1, len(line) - 2)
        way = line[k + 1, :3] - line[k - 1, :3]
        t = (k + 2 * np.einsum("ij,ij->i", P - line[k, :3], way) / np.sum(way * way, axis=1)) / (len(line) - 1)
        return t, (D[np.arange(len(P)), k] < line[k, 3] * 1.15) & (P[:, 1] > 0.17) & (t > 0.12)

    def _calm(self, head):
        """The face's normals leaned towards a ball's whose middle sits low: one clean edge of shade under the cheeks."""
        h, (_, y, z) = self.d.head, head.V.T
        ball = (head.V - vec(0, 0, h.at - 0.14)) / vec(h.wide, h.deep, h.up) ** 2
        ball /= np.linalg.norm(ball, axis=1)[:, None]
        k = h.calm * np.clip((0.05 - y) / 0.2, 0, 1) * np.clip((h.at + 0.3 - z) / 0.2, 0, 1)
        N = head.N + (ball - head.N) * k[:, None]
        head.N = N / np.linalg.norm(N, axis=1)[:, None]
        return head

    def _even(self, part):
        if self.d.even:
            N = soften(part, part.N, self.d.even)
            part.N = N / np.linalg.norm(N, axis=1)[:, None]
        return part

    def sculpted(self):
        return [
            self._calm(self._even(mesh.sculpt("head", self.head_and_ears, (-0.8, -0.62, 0.45), (0.8, 0.55, 1.6), self.d.head_faces, 0.0095, mirror=True, feel=self.d.feel))),
            self._even(mesh.sculpt("body", self.body, (-0.6, -0.34, -0.03), (0.82, 0.68, 1.02), self.d.body_faces, self.d.grain, feel=self.d.feel, lens=self._lens())),
        ]
