"""A hand that can move: a soft palm, three plump fingers and a thumb. All of it is his right one, in the
hand's own frame, from the wrist: u across it (away from his body), a along it to the fingertips, p out of
the palm. He is sculpted with the fingers spread; the page closes them (page/src/hero/hands.ts)."""
import numpy as np

from kit import sdf
from kit.paint import step
from kit.sdf import vec

FINGERS = ("finger1", "finger2", "finger3")  # from his body outwards; the thumb is on the side of the first
SPLAY = 25  # degrees between two fingers as sculpted


class Hand:
    def __init__(self, design, way):
        """way: the way the arm points while it hangs."""
        l = design.limbs
        across = vec(1, 0, 0) - way * way[0]
        across /= np.linalg.norm(across)
        self.frame = np.array([across, way, np.cross(across, way)])
        self.big = k = l.mitt / 0.08
        thick, apart, long = l.fingers
        self.digits = {"thumb": (vec(-0.046, 0.026, 0.012) * k, vec(-0.104, 0.07, 0.026) * k, thick * 0.93)}
        for i, name in enumerate(FINGERS, -1):
            root, turn = vec(apart * i, 0.07 * k, 0), np.radians(SPLAY * i)
            tip = root + vec(np.sin(turn), np.cos(turn), 0.12) * (long - 0.006 * abs(i))
            self.digits[name] = (root, tip, thick)

    def local(self, Q):
        """Points round the wrist, as they lie while the arm hangs, in the hand's own frame."""
        return Q @ self.frame.T

    def world(self, q):
        return q @ self.frame

    def shape(self, q):
        k = self.big
        d = sdf.superellipsoid(q, vec(0, 0.03, 0) * k, vec(0.078, 0.066, 0.058) * k)
        for name, (root, tip, thick) in self.digits.items():
            d = sdf.join(d, sdf.cone(q, root, tip, thick, thick * 0.97), 0.022 if name == "thumb" else 0.011)
        return d

    def follows(self, q):
        """name: how much each point goes with that finger rather than the palm."""
        near = np.array([sdf.cone(q, root, tip, thick, thick) for root, tip, thick in self.digits.values()])
        mine, out = np.argmin(near, axis=0), {}
        for i, (name, (root, tip, _)) in enumerate(self.digits.items()):
            way = (tip - root) / np.linalg.norm(tip - root)
            out[name] = step(-0.004, 0.03, (q - root) @ way) * (mine == i) * step(0.03, 0.01, near[i])
        return out

    def pads(self, q):
        """How far each point of the skin is one of the soft cushions: in the palm, and under each fingertip."""
        k = self.big
        inside = step(0.012, 0.024, q[:, 2])
        on = step(1.1, 0.9, np.hypot(q[:, 0] / 0.043, (q[:, 1] - 0.028 * k) / 0.032)) * inside
        for root, tip, thick in self.digits.values():
            on = np.maximum(on, step(1.1, 0.88, np.linalg.norm((q - tip - vec(0, 0, thick * 0.9)) / (thick * 0.72), axis=1)))
        return on * step(0.02, 0.01, self.shape(q))
