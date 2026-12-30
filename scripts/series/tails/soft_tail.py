"""A tail as a soft chain: 40 links that keep their length, heavy where the tail
is thick, drawn by their own weight and by the body they hang on, held toward
the pose its owner wants, and stopped by the floor with friction.

Only the links' headings move, so length and thickness can't change. Lengths are
in the body's own art units, x away from the body and y up; the headings that
come out are the film's own (`TailPose.bends`, engine/tail-chain.ts).
"""

from dataclasses import dataclass, field

import numpy as np

FPS = 30
STEPS = 12
#: Art units in a meter, a champion being as tall as a small child.
METER = 210
GRAVITY = 9.81 * METER
#: How hard the floor is: how often what bounces on it would, a second.
FLOOR_HARD = 90
#: So many art units before its own head a tip begins to feel it.
HEAD_SOFT = 14


@dataclass(frozen=True)
class Feel:
    """How a tail behaves, the same for every scene."""

    #: How often it would swing by itself, a second, and how much of that swing
    #: is lost (1: it comes back without passing by).
    swings: float = 2.1
    settles: float = 0.34
    #: How stiff its tip is against its root.
    tip: float = 0.05
    #: How light and how thin its thin ends count, at the least, of its thickest.
    #: (A tip as light as it is drawn would only follow the rest like a stick.)
    fluff: float = 0.6
    #: What its tip carries (an orb), as a share of the tail's own weight.
    carries: float = 0.0
    #: The share of its weight that its owner lets hang.
    hangs: float = 0.3
    air: float = 0.6
    grips: float = 0.55
    #: How firmly the first links hold to the body.
    rooted: float = 30.0
    #: How near its root, sideways, its tip comes: its own head is there, and a
    #: flame behind that is lost (FIRE_CLEAR in engine/tail-faults.ts).
    clear: float = -np.inf


@dataclass
class Moment:
    """One frame of what the body does: where the root is (x along the way, up
    over the floor), and the headings its owner wants, root to tip."""

    x: float
    up: float
    told: np.ndarray
    hangs: float | None = None


@dataclass
class Held:
    """The tail in one frame."""

    bends: np.ndarray
    points: np.ndarray
    #: From how far to how far along itself it lies on the floor, in links.
    lies: list = field(default_factory=list)
    #: How fast its tip goes, in art units a second: x away from the body, y up.
    goes: tuple = (0.0, 0.0)


def floor_is_flat(x):
    return np.zeros_like(x)


class SoftTail:
    def __init__(self, drawn: dict, feel: Feel = Feel(), still: float = 0, floor=floor_is_flat):
        points = np.array(drawn["points"], float)
        self.half = points[:, 2]
        steps = np.diff(points[:, :2], axis=0)
        # The last station has a heading of its own and no length.
        self.long = np.append(np.hypot(*steps.T), 0)
        self.drawn = np.degrees(np.arctan2(-steps[:, 1], steps[:, 0]))
        self.drawn = np.append(self.drawn, self.drawn[-1])
        self.count = len(points)
        self.feel, self.floor = feel, floor
        self.still = int(round(still * (self.count - 1)))
        counts = self.half.clip(feel.fluff * self.half.max())
        between = (counts[1:] + counts[:-1]) / 2
        self.mass = np.append(between**2 * self.long[:-1], 0)
        self.mass = (self.mass + np.append(0, self.mass[:-1])) / 2
        self.mass /= self.mass.sum()
        self._springs()
        # (Its springs are the tail's own: what it carries weighs on them.)
        self.mass[-1] += feel.carries

    # What holds it.

    def _springs(self):
        n = self.count
        # Softer and softer toward the tip.
        firm = self.feel.tip ** np.linspace(0, 1, n)
        firm[0] = self.feel.rooted
        firm[1 : self.still + 1] = self.feel.rooted
        # Differences between neighbors; the first link's against the body.
        self.links = np.eye(n) - np.eye(n, k=-1)
        stiff = self.links.T @ (firm[:, None] * self.links)
        turns = self._turns(np.radians(self.drawn))
        heavy = self._weighed(turns)
        # (The last station has no length: a hair of weight keeps it in line.)
        heavy += np.eye(n) * heavy.trace() * 1e-7
        root = np.linalg.inv(np.linalg.cholesky(heavy))
        slowest = np.linalg.eigvalsh(root @ stiff @ root.T)[0]
        wanted = (2 * np.pi * self.feel.swings) ** 2
        self.firm = firm * wanted / slowest
        self.lossy = self.firm * 2 * self.feel.settles / (2 * np.pi * self.feel.swings)
        self.extra = np.eye(n) * heavy.trace() * 1e-7

    def _turns(self, angles):
        """How every station goes (x, y) as each link turns."""
        n = self.count
        before = np.tri(n, k=-1)
        return np.stack(
            [before * (-self.long * np.sin(angles)), before * (self.long * np.cos(angles))]
        )

    def _weighed(self, turns):
        return sum(t.T @ (self.mass[:, None] * t) for t in turns)

    def _points(self, angles, root):
        on = np.stack([self.long * np.cos(angles), self.long * np.sin(angles)], 1)
        return root + np.vstack([[0, 0], np.cumsum(on, 0)[:-1]])

    def told_at(self, told) -> np.ndarray:
        """Headings told at any number of places, at every link; the part on the
        back stays as it is drawn, and goes over in a quarter of the length."""
        n = self.count
        want = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(told)), told)
        if not self.still:
            return want
        free = ((np.arange(n) - self.still) / (0.25 * (n - 1))).clip(0, 1)
        free = free * free * (3 - 2 * free)
        return self.drawn + (want - self.drawn) * free

    # What it does.

    def play(self, moments: list[Moment], settle: float = 2.0) -> list[Held]:
        """The tail in every frame; before the first it has come to rest there."""
        first = moments[0]
        angles = np.radians(self.told_at(first.told))
        still = [first] * int(settle * FPS)
        state = (angles, np.zeros(self.count), np.zeros((self.count, 2)))
        out = []
        for k, (now, then) in enumerate(self._pairs(still + moments)):
            for s in range(STEPS):
                state, touched = self._step(state, now, then, s / STEPS, (s + 1) / STEPS)
            if k >= len(still) - 1:
                out.append(self._held(state, then, touched))
        return out

    @staticmethod
    def _pairs(moments):
        return zip(moments[:-1], moments[1:])

    def _root(self, it: Moment, told0: float):
        # (On the floor its root lies on it too, that much higher in the body.)
        low = self.half[0] * np.cos(np.radians(told0))
        return np.array([it.x, max(it.up, low if not self.still else it.up)])

    def _step(self, state, now, then, a, b):
        angles, spins, speeds = state
        h = 1 / FPS / STEPS
        want0, want1 = self.told_at(now.told), self.told_at(then.told)
        want = np.radians(want0 + (want1 - want0) * b)
        want_goes = np.radians(want1 - want0) * FPS
        root0, root1 = self._root(now, want0[0]), self._root(then, want1[0])
        root, root_goes = root0 + (root1 - root0) * a, (root1 - root0) * FPS
        hangs = self.feel.hangs if then.hangs is None else then.hangs

        turns = self._turns(angles)
        points = self._points(angles, root)
        left = self.mass[:, None]
        heavy = self._weighed(turns) + self.extra
        # What it had, its weight and the air it goes through.
        push = left * (speeds - root_goes)
        push[:, 1] -= self.mass * hangs * GRAVITY * h
        drag = self.mass * self.feel.air * h
        push -= drag[:, None] * root_goes
        pull = sum(t.T @ push[:, i] for i, t in enumerate(turns)) + self.extra @ spins
        whole = heavy + sum(t.T @ (drag[:, None] * t) for t in turns)
        # Its springs, from where they will be at the end of the step.
        bent = self.links @ (angles - want)
        whole += self.links.T @ (((h * h) * self.firm + h * self.lossy)[:, None] * self.links)
        pull += self.links.T @ (-h * self.firm * bent + h * self.lossy * (self.links @ want_goes))
        # The floor: as hard as it has to be for its weight, and its grip.
        deep = self.floor(points[:, 0]) + self.half - points[:, 1]
        near = deep > -0.6
        hard = np.where(near, self.mass.max() * (2 * np.pi * FLOOR_HARD) ** 2, 0)
        stop = 2 * np.sqrt(hard * self.mass.max()) * 0.5 * (deep > 0)
        lifts = np.where(near, hard * np.maximum(deep, 0), 0)
        w = np.where(deep > 0, h * h * hard + h * stop, 0)
        whole += turns[1].T @ (w[:, None] * turns[1])
        pull += turns[1].T @ (h * lifts - w * root_goes[1])
        slides = np.abs(speeds[:, 0]) + 2.0
        grip = h * self.feel.grips * lifts / slides
        whole += turns[0].T @ (grip[:, None] * turns[0])
        pull += turns[0].T @ (-grip * root_goes[0])

        # Its own head: soft, so that it turns the tip back and never stops it dead.
        inside = root[0] + self.feel.clear + HEAD_SOFT - points[-1, 0]
        if inside > 0:
            hard = self.mass.sum() * 0.1 * (2 * np.pi * 9) ** 2 * inside / HEAD_SOFT
            stop = 2 * np.sqrt(hard * self.mass.sum() * 0.1)
            tip = turns[0][-1]
            whole += np.outer(tip, tip) * (h * h * hard + h * stop)
            pull += tip * (h * hard * inside)

        spins = np.linalg.solve(whole, pull)
        speeds = root_goes + np.stack([t @ spins for t in turns], 1)
        return (angles + h * spins, spins, speeds), deep

    def _held(self, state, now, deep) -> Held:
        angles, _, speeds = state
        points = self._points(angles, self._root(now, self.told_at(now.told)[0]))
        off = points[:, 1] - self.half - self.floor(points[:, 0])
        return Held(
            bends=np.degrees(angles),
            points=points,
            lies=runs(off < 0.5),
            goes=(float(speeds[-1][0]), float(speeds[-1][1])),
        )


def runs(yes) -> list[list[int]]:
    """The stretches where it holds: first and last."""
    out: list[list[int]] = []
    for i, it in enumerate(yes):
        if it and out and out[-1][1] == i - 1:
            out[-1][1] = i
        elif it:
            out.append([i, i])
    return out
