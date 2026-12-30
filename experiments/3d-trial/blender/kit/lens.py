"""A magnifying glass over parts of a shape while it is meshed: an even mesh of the enlarged shape is a
finer one there once it is shrunk back, in one unbroken skin."""
import numpy as np


class Lens:
    def __init__(self, spots):
        """spots: (middle, how far its glass reaches, how many times larger its middle is) for each."""
        self.spots = [(np.asarray(c, float), reach, times - 1) for c, reach, times in spots]

    def _push(self, P):
        """How far each point moves, and how that changes from place to place."""
        out, bend = np.zeros_like(P), np.tile(np.eye(3), (len(P), 1, 1))
        for c, reach, more in self.spots:
            r = np.maximum(np.linalg.norm(P - c, axis=1), 1e-9)
            n = (P - c) / r[:, None]
            fade = np.exp(-r / reach)
            far = more * reach * (1 - fade)
            out += n * far[:, None]
            nn = n[:, :, None] * n[:, None, :]
            bend += nn * (more * fade)[:, None, None] + (np.eye(3) - nn) * (far / r)[:, None, None]
        return out, bend

    def enlarge(self, P):
        return P + self._push(P)[0]

    def shrink(self, Q, steps=40):
        """Where enlarged points came from. Every push is outward, so there is one answer, and stepping finds it."""
        P = Q.copy()
        for _ in range(steps):
            out, bend = self._push(P)
            off = Q - P - out
            if np.abs(off).max() < 1e-7:
                return P
            P = P + np.linalg.solve(bend, off[:, :, None])[:, :, 0]
        raise RuntimeError(f"lens: {np.sum(np.abs(off).max(axis=1) > 1e-7)} of {len(Q)} points found no way back")
