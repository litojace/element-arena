"""Pads and lotuses: on the ponds where the client's table says (its live
water passes round them), and strewn over the lake."""
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import LITTLE, THING

from game_view import place

from . import plants
from .beyond import BOAT
from .land import LAKE, POND, islets, outside, ponds

PX = 100.0


class Flora:
    """A few shapes of pad and lotus, stood many times."""

    def __init__(self):
        self.pads, self.lotuses = [plants.pad(k) for k in range(1, 7)], [plants.lotus(k) for k in (1, 2)]

    def pad(self, k, at, r):
        kit.stand(self.pads[k % 6], at, r / PX, 1.7 * k, THING)

    def lotus(self, k, at, r):
        kit.stand(self.lotuses[k % 2], at, r / PX, 0.9 * k, THING)


def on_ponds(layout, flora):
    for (a, b, _), life, k in zip(ponds(layout["hazards"]), layout["afloat"], range(9)):
        spot = lambda dx, dy, up: tuple(float(v) for v in place(a + dx, b + dy, POND + up))
        for i, (dx, dy, r) in enumerate(life["pads"]):
            flora.pad(i + 7 * k, spot(dx, dy, 0.2), r)
        for i, (dx, dy, r) in enumerate(life["lotuses"]):
            flora.lotus(i + k, spot(dx, dy, 1.2), r)


def on_lake(flora, seed=81):
    """Rafts of pads in the lake's quiet corners, most in the lee of the reeds."""
    r = np.random.default_rng(seed)
    taken = [(*BOAT, 80.0)]
    rafts = [(float(r.uniform(-780, 2380)), float(r.uniform(960, 1600))) for _ in range(26)]
    rafts += [(float(r.choice((-1, 1)) * r.uniform(860, 1560) + 800), float(r.uniform(30, 940))) for _ in range(30)]
    rafts += [(float(r.uniform(-780, 2380)), float(r.uniform(-250, -110))) for _ in range(26)]
    # A few by the meadow's own shore, where they are seen most.
    rafts += [(-70, 210), (-84, 700), (1684, 330), (1690, 620), (250, 968), (840, 972), (1340, 966)]
    for n, (cx, cy) in enumerate(rafts):
        for k in range(int(r.integers(4, 9))):
            x, y, q = cx + float(r.normal(0, 44)), cy + float(r.normal(0, 24)), float(r.uniform(8, 19))
            at = np.float32([[x]]), np.float32([[y]])
            wet = outside(*at)[0, 0] > 24 + q or y < -84
            if not wet or islets(*at)[0, 0] > 0.05 or any(np.hypot(x - a, (y - b) / 0.65) < q + s + 1 for a, b, s in taken):
                continue
            taken.append((x, y, q))
            spot = place(x, y, LAKE + 0.2)
            flora.pad(n + k, tuple(map(float, spot)), q)
            if k % 5 == 1:
                flora.lotus(k, tuple(float(v) for v in place(x, y, LAKE + 1.2)), min(12.0, q * 0.72))


def loose_petals(spots, height):
    made = plants.loose_petal(3)
    for k, (x, y) in enumerate(spots):
        kit.stand(made, tuple(float(v) for v in place(x, y, height + 0.4)), 0.075, 2.1 * k, LITTLE)
