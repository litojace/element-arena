"""python -m unittest discover -s scripts/series/tails -p "test_*.py" """

import json
import unittest
from pathlib import Path

import numpy as np
from soft_tail import Feel, Moment, SoftTail, runs

HERE = Path(__file__).parent
DRAWN = json.loads((HERE / "drawn.json").read_text())["tails"]
FEEL = Feel(**json.loads((HERE / "feels.json").read_text())["pyranda"])
EASE = np.array([-16, 2, 26, 60, 84.0])
SIDE = DRAWN["pyranda left"]


def stands(n, told=EASE):
    return [Moment(0, SIDE["under"], told)] * n


def hops(high=45, long=12, n=60):
    out = []
    for k in range(n):
        s = (k - 10) / long
        up = 4 * high * s * (1 - s) if 0 < s < 1 else 0
        out.append(Moment(0, SIDE["under"] + up, EASE))
    return out


class SoftTailTest(unittest.TestCase):
    def setUp(self):
        self.tail = SoftTail(SIDE, FEEL)

    def test_keeps_every_link_as_long_as_it_is_drawn(self):
        for held in self.tail.play(hops()):
            long = np.hypot(*np.diff(held.points, axis=0).T)
            np.testing.assert_allclose(long, self.tail.long[:-1], atol=1e-9)

    def test_stays_still_when_nothing_moves(self):
        first, *_, last = self.tail.play(stands(30))
        np.testing.assert_allclose(first.bends, last.bends, atol=0.5)

    def test_lies_on_the_floor_and_never_under_it(self):
        flat = np.array([-20, -20, -10, 0, 40.0])
        for moments in (stands(5, flat), hops()):
            for held in self.tail.play(moments):
                self.assertGreater((held.points[:, 1] - self.tail.half).min(), -1.2)
        self.assertTrue(self.tail.play(stands(3, flat))[-1].lies)

    def test_droops_going_up_and_swings_on_after_landing(self):
        played = self.tail.play(hops())
        tip = np.array([it.bends[-1] for it in played])
        self.assertLess(tip[10:18].min(), tip[0] - 15)
        self.assertGreater(np.ptp(tip[24:34]), 5)
        # And is at rest again 0.8 s after it.
        self.assertLess(np.ptp(tip[48:]), 4)

    def test_the_tip_comes_after_the_middle(self):
        played = np.array([it.bends for it in self.tail.play(hops())])
        middle, tip = played[8:20, 20].argmin(), played[8:20, 40].argmin()
        self.assertGreater(tip, middle)

    def test_a_flame_stays_clear_of_its_own_head(self):
        up = np.array([0, 40, 90, 130, 150.0])
        moments = stands(8) + stands(25, up)
        nearest = lambda feel: min(  # noqa: E731
            it.points[-1, 0] for it in SoftTail(SIDE, feel).play(moments)
        )
        free = Feel(**{**FEEL.__dict__, "clear": -np.inf})
        self.assertLess(nearest(free), 50)
        self.assertGreater(nearest(FEEL), 60)

    def test_what_lies_on_the_back_stays_as_drawn(self):
        behind = DRAWN["pyranda up"]
        tail = SoftTail(behind, Feel(**{**FEEL.__dict__, "clear": -np.inf}), behind["still"])
        moments = [
            Moment(0, behind["under"] + 20 * abs(np.sin(k / 6)), np.array([-4, 10, 40, 70, 90.0]))
            for k in range(40)
        ]
        for held in tail.play(moments):
            np.testing.assert_allclose(held.bends[:12], tail.drawn[:12], atol=6)

    def test_what_its_tip_carries_makes_it_swing_wider(self):
        def swings(feel):
            played = SoftTail(SIDE, feel).play(hops())
            return np.ptp([it.bends[-1] for it in played])

        self.assertGreater(swings(Feel(**{**FEEL.__dict__, "carries": 0.06})), swings(FEEL) + 2)

    def test_climbs_over_a_sill_and_lies_down_after_it(self):
        sill = lambda x: np.interp(x, [-14, -8, 8, 14], [0, 12, 12, 0])  # noqa: E731
        low = np.array([-20, -10, 0, 0, 30.0])
        # (Its body steps up with it.)
        way = [40 - 4.0 * k for k in range(60)]
        moments = [Moment(x, SIDE["under"] + 9 * max(0, 1 - abs(x) / 40), low) for x in way]
        tail = SoftTail(SIDE, FEEL, floor=sill)
        over = [it.points[:, 1] - tail.half - sill(it.points[:, 0]) for it in tail.play(moments)]
        self.assertGreater(min(map(min, over)), -3)
        self.assertTrue(tail.play(moments)[-1].lies)

    def test_runs(self):
        self.assertEqual(runs([True, True, False, True]), [[0, 1], [3, 3]])


if __name__ == "__main__":
    unittest.main()
