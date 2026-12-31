"""<venv>/bin/python -m unittest discover -s scripts/series/puppet/rest -p "test_*.py" """

import sys
import unittest
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from at_rest import lies
from kitchen_lens import KitchenLens
from shapes import Part, block
from spoon_lies import SPOON, Spoon
from spoon_solid import half_widths, solid, weighed


class Lying(unittest.TestCase):
    def test_a_block_lies_flat_on_its_ends(self):
        rest = lies(np.array([(0, 0), (10, 0), (10, 2), (0, 2)]), (5, 1))
        self.assertAlmostEqual(rest.turned, 0)
        self.assertEqual((rest.weight, rest.apart, rest.high), (5, 10, 1))

    def test_a_ball_on_a_stick_leans_by_how_much_lower_the_ball_is(self):
        rest = lies(np.array([(0, 0), (10, -1)]), (9, 0))
        self.assertAlmostEqual(np.tan(np.radians(rest.turned)), 0.1)
        self.assertAlmostEqual(rest.up((0, 0)), 0)
        self.assertAlmostEqual(rest.up((10, -1)), 0)

    def test_what_would_tip_over_is_refused(self):
        with self.assertRaisesRegex(ValueError, "weight's middle"):
            lies(np.array([(0, 0), (1, 0)]), (3, 1))


class TheSpoon(unittest.TestCase):
    def test_is_as_long_and_wide_as_drawn(self):
        points = np.concatenate([part.points for part in solid(SPOON, SPOON["deep"])])
        low, high = points.min(0), points.max(0)
        self.assertAlmostEqual(high[0], 40, delta=0.1)
        self.assertAlmostEqual(low[0], -5.975, delta=0.1)
        self.assertAlmostEqual(high[1], half_widths(SPOON["bowl"])[:, 1].max(), delta=0.05)
        self.assertAlmostEqual(low[2], -SPOON["deep"], delta=0.02)

    def test_is_weighed_as_a_block_would_be(self):
        block_ = Part("block", "thing", (0, 0, 0), *block((1, 0, 0), (5, 2, 3)))
        much, middle = weighed([block_])
        self.assertAlmostEqual(much, 24)
        np.testing.assert_allclose(middle, (3, 1, 1.5))

    def test_touches_with_its_belly_and_its_handles_end_only(self):
        for deep in SPOON["tried"][1:]:
            spoon = Spoon(deep)
            end, belly = spoon.rest.touches
            self.assertAlmostEqual(end[0], SPOON["knob"]["middle"], delta=0.4)
            self.assertAlmostEqual(belly[0], 30, delta=1.5)
            for part in spoon.lying("left", (0, 0, 0)):
                low = part.points[:, 2].min()
                if part.name in ("knob", "bowl"):
                    self.assertAlmostEqual(low, 0, delta=0.03, msg=part.name)
                else:
                    self.assertGreater(low, 0.5, part.name)

    def test_leans_more_the_deeper_its_bowl_is(self):
        leans = [Spoon(deep).rest.turned for deep in SPOON["tried"]]
        self.assertEqual(leans, sorted(leans))
        self.assertAlmostEqual(leans[0], 0, delta=0.1)

    def test_rolled_to_a_side_its_weight_goes_up_so_it_rolls_back(self):
        spoon = Spoon(SPOON["deep"])
        for by in (-20, -5, 5, 20):
            self.assertGreater(spoon.rolled(by).high, spoon.rest.high, by)

    def test_lies_whole_on_what_it_touches(self):
        for shot in SPOON["shots"]:
            if shot["on"] == "table":
                self.assertLess(shot["x"], SPOON["table"]["ends"], shot["shot"])


class TheLens(unittest.TestCase):
    def test_puts_a_place_where_the_film_does(self):
        # (seenAt(0.4, 5000, { feet: 1370, x: 330 }): the bench's floor at 4.4, 0.4.)
        lens = KitchenLens(next(s for s in SPOON["shots"] if s["shot"] == "47")["lens"])
        x, y = lens.pixel(lens.world(440, 40, 0))
        self.assertAlmostEqual(x, 330, delta=0.1)
        self.assertAlmostEqual(y, 1370, delta=0.1)


if __name__ == "__main__":
    unittest.main()
