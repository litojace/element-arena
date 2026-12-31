"""Where one ground meets another: paving whose ends wander, with sand blown
over them and stones come loose, never one straight line across the way."""
import numpy as np

import kit
from camera import UNIT
from kinds import LITTLE
from noise import smooth, wave

SWAY, DRIFT = 0.42, 0.075  # how far an end wanders, how high the drift lies on it


class Stretch:
    """Paving from `west` to `east`; an end that is None runs on."""

    def __init__(self, west, east, seed, sway=SWAY):
        self.west, self.east, self.seed, self.sway = west, east, seed, sway

    def end(self, side, y):
        """Where the west (-1) or the east (1) end lies, `y` off."""
        y = np.asarray(y, np.float32)
        x = self.west if side < 0 else self.east
        return x + self.sway * (wave(y, self.seed + side, 3.1) + 0.10 * (y + 1.0) * side)

    def depth(self, x, y):
        """How far inside the paving a point lies; outside it is under 0."""
        d = np.full(np.broadcast(x, y).shape, 9.0, np.float32)
        if self.west is not None:
            d = np.minimum(d, x - self.end(-1, y))
        if self.east is not None:
            d = np.minimum(d, self.end(1, y) - x)
        return d

    def drift(self, x, y, patch):
        """How high the loose ground lies over the ends; `patch` is noise,
        so it reaches in here and leaves the stones bare there."""
        d = self.depth(x, y)
        reach = 0.12 + 0.75 * smooth(0.46, 0.66, patch)
        return DRIFT * smooth(reach, -0.05, d) * smooth(-0.9, -0.1, d)

    def keeps(self, r, give=0.16):
        """Whether a stone laid here is still in its place."""
        return lambda x, y: float(self.depth(x, y)) + float(r.uniform(-give, give)) > 0

    def reach(self):
        """From where to where stones may lie, for paving.py's `x0`, `x1`."""
        far = self.sway * 1.6 + 0.6
        return self.west - far if self.west is not None else None, self.east + far if self.east is not None else None


def loose(terrain, stretch, low, high, stones, many=26, long=0.30):
    """Stones that came away from the ends of a stretch, tilted and half sunk,
    fewer the further they lie; `low` to `high` is how far off. None lies on
    a thing the layout sets there."""
    taken = [(p["x"] / UNIT, terrain.foot(p["x"], p["y"], 80)[1], p["w"] * p["k"] / 2 / UNIT) for p in terrain.layout["placements"]]
    r = np.random.default_rng(stretch.seed + 5)
    s = kit.Shape("loose-stones", stretch.seed)
    for side, at in ((-1, stretch.west), (1, stretch.east)):
        for _ in range(many if at is not None else 0):
            y, away = float(r.uniform(low, high)), 0.10 + float(r.exponential(0.32))
            x, k = float(stretch.end(side, y)) + side * away, float(r.uniform(0.45, 1.0))
            if any(abs(x - px) < half + 0.12 and abs(y - py) < half + 0.12 for px, py, half in taken):
                continue
            s.use(stones[int(r.integers(len(stones)))])
            s.box((x, y, float(terrain.ground(x, y)) + 0.006), (long * k, long * 0.62 * k, 0.055), 0.014, tuple(float(v) for v in (r.uniform(-0.12, 0.12), r.uniform(-0.16, 0.16), r.uniform(-0.7, 0.7))))
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
