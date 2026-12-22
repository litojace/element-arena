"""The virtual camera over a recorded fight (scripts/pvp-video/README.md),
shared by direct.py (the wide cut) and reel.py (the vertical Reel).

It frames where the fight is: the busiest spot of hits and casts and the
fighters near it (all of them when two or fewer stand), never tighter than
min_w, widens before a fight spreads, eases there (a critically damped
spring) and keeps the fighters it follows, and their names, inside the
frame. It knows the whole fight in advance, so it is there a moment early.
Every pixel stays the game's own: it only says what to crop.
"""
import math


class Camera:
    def __init__(self, snaps, tick, fps, frames, to_px, bounds, aspect, min_w,
                 ult_ticks=(), before=0, margin=210, ult_margin=300,
                 linger=1.2):
        """snaps: one per server tick, each with "players" (id, x, y, hp,
        out) and "events" (kind, x, y; and id, to count each once).
        to_px: world point to master pixels. bounds: the master region a
        crop stays inside (x0, y0, x1, y1). aspect: the crop's width over
        height. before: ticks before play starts (the camera frames
        everyone). linger: seconds a knocked-out fighter stays framed."""
        self.snaps, self.tick, self.fps, self.frames = snaps, tick, fps, frames
        self.to_px, self.bounds, self.aspect = to_px, bounds, aspect
        self.min_w, self.before = min_w, before
        self.margin, self.ult_margin, self.linger = margin, ult_margin, linger
        self.ult_ticks = list(ult_ticks)
        seen = set()
        self.hits = []  # (tick, x, y, weight)
        for i, s in enumerate(snaps):
            for e in s.get("events", []):
                if "id" in e:
                    if e["id"] in seen:
                        continue
                    seen.add(e["id"])
                if e["kind"] in ("hit", "beam", "burst", "cast", "impact"):
                    self.hits.append((i, e["x"], e["y"], 3.0 if e["kind"] == "cast" else 1.0))
        self.actions = []
        for i in range(len(snaps)):
            self.actions.append(self.action(i, self.actions[-1] if self.actions else None))

    # Where to look -------------------------------------------------------
    def fighters(self, i):
        """The fighters standing at tick i, and for a moment after a
        knockout the one who fell: the camera stays on the blow."""
        alive = lambda p: not p.get("out") and p["hp"] > 0
        was = {p["id"] for p in self.snaps[max(0, i - round(self.linger * self.tick))]["players"]
               if alive(p)}
        return [p for p in self.snaps[i]["players"] if alive(p) or p["id"] in was]

    def action(self, i, prev):
        """The busiest spot of hits and casts around tick i (looking ahead
        a little), not their average, which with two fights apart would be
        the empty ground between them. It stays on the fight it was on
        (prev) until another is clearly busier."""
        # (Weights fall to nothing at both ends, so the point glides.)
        near = [(x, y, w * (1.0 - abs(t - i - 4) / 34))
                for t, x, y, w in self.hits if -30 < t - i < 38]
        if not near:
            return None

        def mass(cx, cy):
            return sum(w for x, y, w in near if math.hypot(x - cx, y - cy) < 400)

        best = max(near, key=lambda h: mass(h[0], h[1]))[:2]
        c = prev if prev and mass(*prev) * 1.5 >= mass(*best) else best
        pts = [(x, y, w) for x, y, w in near if math.hypot(x - c[0], y - c[1]) < 400]
        tw = sum(w for *_, w in pts)
        if tw <= 0:
            return c
        return (sum(x * w for x, _, w in pts) / tw, sum(y * w for _, y, w in pts) / tw)

    def target(self, i):
        """The points to frame at tick i and the room around them."""
        standing = self.fighters(i)
        if len(standing) <= 2 or i < self.before or not self.actions[i]:
            pts = [(p["x"], p["y"]) for p in standing] or [(800, 450)]
        else:
            ax, ay = self.actions[i]
            # The fighters near it: all of one within 420, none past 620,
            # and in between, pulled in towards the action, so one stepping
            # in or out widens the framing smoothly rather than at once.
            pts = [(ax, ay)]
            for p in standing:
                d = math.hypot(p["x"] - ax, p["y"] - ay)
                k = min(1.0, max(0.0, (620 - d) / 200))
                if k > 0:
                    pts.append((ax + k * (p["x"] - ax), ay + k * (p["y"] - ay)))
        # An ultimate about to go off or going off: wider, to see all of it.
        margin = self.margin
        if any(-20 <= i - t <= 45 for t in self.ult_ticks):
            margin = self.ult_margin
        return pts, margin

    def aim(self, f):
        """target() at frame f, between two ticks: the client draws
        fighters moving smoothly between snapshots, so the points do too."""
        last = len(self.snaps) - 1
        t = f / self.fps * self.tick
        i = min(last, int(t))
        (a, margin), (b, _) = self.target(i), self.target(min(last, i + 1))
        if len(a) != len(b):
            return a, margin
        u = t - int(t)
        return [(x0 + u * (x1 - x0), y0 + u * (y1 - y0))
                for (x0, y0), (x1, y1) in zip(a, b)], margin

    # Crops -----------------------------------------------------------------
    @staticmethod
    def box(pts, margin, top=60):
        xs = [x for x, _ in pts]
        ys = [y for _, y in pts]
        return (min(xs) - margin, min(ys) - margin - top,
                max(xs) + margin, max(ys) + margin)

    def limits(self):
        bx0, by0, bx1, by1 = self.bounds
        return bx0, by0, bx1, by1, min(bx1 - bx0, (by1 - by0) * self.aspect)

    def clamp(self, cx, cy, w):
        bx0, by0, bx1, by1, wmax = self.limits()
        w = min(w, wmax)
        h = w / self.aspect
        cx = min(max(cx, bx0 + w / 2), bx1 - w / 2)
        cy = min(max(cy, by0 + h / 2), by1 - h / 2)
        return cx, cy, w

    def fit(self, box):
        """The box as a crop of the master at the cut's aspect, inside it."""
        x0, y0, x1, y1 = box
        (px0, py0), (px1, py1) = self.to_px(x0, y0), self.to_px(x1, y1)
        w = max(px1 - px0, (py1 - py0) * self.aspect, self.min_w)
        return self.clamp((px0 + px1) / 2, (py0 + py1) / 2, w)

    def keep(self, cx, cy, w, pts):
        """The crop moved (and widened if it must) so the fighters it
        follows, their names and health bars above them, are inside it."""
        bx0, by0, bx1, by1, wmax = self.limits()
        x0, y0, x1, y1 = self.box(pts, 70, top=50)  # a nameplate sits ~110 above
        (px0, py0), (px1, py1) = self.to_px(x0, y0), self.to_px(x1, y1)
        w = max(w, min(px1 - px0, wmax), min((py1 - py0) * self.aspect, wmax))
        w = min(w, wmax)
        h = w / self.aspect
        # Too big to fit (four fighters apart in a square crop): no crop
        # keeps them all, so the eased path leads, drawn towards their middle
        # the less they overflow (all the way where they just fit, where the
        # two limits meet), so the crop never jumps as fighters come and go.
        cx = self.lean(cx, px0, px1, w)
        cy = self.lean(cy, py0, py1, h)
        return self.clamp(cx, cy, w)

    @staticmethod
    def lean(c, lo, hi, size):
        """c kept so lo..hi is inside a crop of `size` around it; when the
        span is wider than the crop, towards its middle by how little it
        overflows (all the way at no overflow, none past half the crop)."""
        if hi - lo <= size:
            return min(max(c, hi - size / 2), lo + size / 2)
        k = max(0.0, 1 - (hi - lo - size) / (0.5 * size))
        return k * (lo + hi) / 2 + (1 - k) * c

    # The path ------------------------------------------------------------------
    def path(self, rest=None):
        """The crop (cx, cy, w) of every frame. rest(f), when given, is the
        crop a frame where the camera does not follow the fight should rest
        on (a card over the court), or None to follow it."""
        fps, frames = self.fps, self.frames
        self.aims = [self.aim(f) for f in range(frames)]
        want = []
        for f, (pts, margin) in enumerate(self.aims):
            fixed = rest(f) if rest else None
            want.append(fixed if fixed else self.fit(self.box(pts, margin)))
        following = [not (rest and rest(f)) for f in range(frames)]
        # Widen early, narrow late: the widest framing of the next 0.75 s,
        # so the camera is already out when a fight spreads.
        ahead = int(fps * 0.75)
        want = [(cx, cy, max(want[k][2] for k in range(f, min(frames, f + ahead + 1))))
                if following[f] else (cx, cy, w)
                for f, (cx, cy, w) in enumerate(want)]
        # Smooth the wish over half a second: no twitching on each hit.
        half = fps // 4
        smooth = []
        for f in range(frames):
            lo, hi = max(0, f - half), min(frames, f + half + 1)
            smooth.append(tuple(sum(want[k][j] for k in range(lo, hi)) / (hi - lo)
                                for j in range(3)))
        # Eased: a critically damped spring, so it glides and settles.
        cam = [list(smooth[0])]
        vel = [0.0, 0.0, 0.0]
        omega, dt = 3.2, 1 / fps
        for f in range(1, frames):
            c = cam[-1][:]
            for j in range(3):
                a = omega * omega * (smooth[f][j] - c[j]) - 2 * omega * vel[j]
                vel[j] += a * dt
                c[j] += vel[j] * dt
            cam.append(c)
        # Keeping the followed fighters in frame, eased: each frame's
        # correction spread over the 0.4 s either side, its largest first, so
        # the camera leans over in time rather than snapping.
        corr = [tuple(a - b for a, b in zip(self.keep(*cam[f], self.aims[f][0]), cam[f]))
                if following[f] else (0.0, 0.0, 0.0) for f in range(frames)]
        win = int(fps * 0.4)

        def spread(values):
            peak = [max(values[max(0, f - win):f + win + 1], key=abs) for f in range(frames)]
            out = []
            for f in range(frames):
                part = peak[max(0, f - win):f + win + 1]
                out.append(sum(part) / len(part))
            return out

        eased = list(zip(*(spread([c[j] for c in corr]) for j in range(3))))
        cam = [tuple(a + b for a, b in zip(cam[f], eased[f])) for f in range(frames)]
        out = [self.keep(*cam[f], self.aims[f][0]) if following[f] else self.clamp(*cam[f])
                for f in range(frames)]
        return self.unjump(out, following)

    def unjump(self, path, following, limit=120, omega=6.0, settle=2.0):
        """With four fighters, the busiest fight can move to another across
        the court, and keeping its fighters in frame would cut there in one
        frame. Where the path leaps between two followed frames (more than
        `limit` master pixels), it is eased from the frame before: a
        critically damped spring that hands back to the path once it is
        within `settle` pixels of it (about half a second). A duel never
        leaps, so its path stays as it was."""
        path = [tuple(p) for p in path]
        dt, f, n = 1 / self.fps, 1, len(path)
        while f < n:
            leap = (following[f] and following[f - 1] and
                    max(abs(a - b) for a, b in zip(path[f], path[f - 1])) > limit)
            if not leap:
                f += 1
                continue
            c, vel = list(path[f - 1]), [0.0, 0.0, 0.0]
            while f < n:
                for j in range(3):
                    a = omega * omega * (path[f][j] - c[j]) - 2 * omega * vel[j]
                    vel[j] += a * dt
                    c[j] += vel[j] * dt
                if max(abs(a - b) for a, b in zip(c, path[f])) < settle and max(map(abs, vel)) * dt < settle:
                    break
                path[f] = self.clamp(*c)
                f += 1
        return path


def motion(path):
    """How a path moves: per axis, its largest step and change of step
    (master pixels per frame), to check it glides."""
    out = []
    for j, name in enumerate(("x", "y", "width")):
        step = max(abs(path[f][j] - path[f - 1][j]) for f in range(1, len(path)))
        jolt = max(abs(path[f][j] - 2 * path[f - 1][j] + path[f - 2][j])
                   for f in range(2, len(path)))
        out.append(f"{name}: largest move {step:.1f} px/frame, change {jolt:.2f}")
    return out
