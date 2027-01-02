"""Water thrown into the air: every parcel of it leaves the ground at its own
moment, slows a little in the air and falls as anything does. What a splash
looks like at any second follows from that, so its drawings agree."""
from dataclasses import dataclass

import numpy as np

F = np.float32
FALL = 15.5  # how fast a fall gathers speed, in champions a second, each second
DRAG = 0.55  # how much of its speed the air takes in a second


@dataclass
class Thrown:
    """Parcels: when and where each leaves (along the crest, ahead, high), how
    fast, and how big it is."""
    born: np.ndarray
    at: np.ndarray
    speed: np.ndarray
    size: np.ndarray
    tone: np.ndarray  # how white it is, 0 to 1

    def __add__(self, other):
        return Thrown(*(np.concatenate([a, b]) for a, b in zip(vars(self).values(), vars(other).values())))

    def when(self, t):
        """Where each is now, how fast, how big and how white. One that isn't
        in the air yet, or has come down, is left out."""
        up = t - self.born
        k = (1 - np.exp(-DRAG * np.clip(up, 0, None))) / DRAG
        fallen = (np.clip(up, 0, None) - k) * FALL / DRAG
        at = self.at + self.speed * k[:, None]
        at[:, 2] -= fallen
        speed = self.speed * np.exp(-DRAG * np.clip(up, 0, None))[:, None]
        speed[:, 2] -= FALL * k
        here = (up > 0) & (at[:, 2] > -0.05)
        return at[here], speed[here], self.size[here], self.tone[here]


def wandering(r, where, knots, low, high):
    """An uneven run of values along a line: what makes a splash fingers."""
    return np.interp(where, np.linspace(-1, 1, knots), r.uniform(low, high, knots))
