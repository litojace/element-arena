"""<venv>/bin/python -m unittest discover -s scripts/series/puppet/rest -p "test_*.py" """

import json
import sys
import unittest
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from at_rest import lies
from kitchen_lens import KitchenLens
from spoon_form import FORM, SPOON, form, smooth
from spoon_lies import Spoon
from spoon_solid import weighed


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
    def test_keeps_the_length_width_and_grip_of_the_first_drawing(self):
        points = np.concatenate([part.points for part in Spoon().parts])
        low, high = points.min(0), points.max(0)
        for found, drawn in ((low[0], -6.45), (high[0], 40), (high[1], 6.8), (low[2], -4)):
            self.assertAlmostEqual(found, drawn, delta=0.1)
        rows = form()
        self.assertAlmostEqual(np.interp(0, rows["at"], rows["wide"]), 1.66, delta=0.1)

    def test_is_one_piece_without_a_step_or_a_corner(self):
        rows = form()
        inner = (rows["at"] > -5) & (rows["at"] < 38)
        at = rows["at"][inner]
        for name in ("wide", "under", "over"):
            slopes = np.diff(rows[name][inner]) / np.diff(at)
            self.assertLess(np.abs(np.diff(slopes)).max(), 0.3, name)

    def test_the_film_reads_the_same_form(self):
        table = json.loads(FORM.read_text())
        for name, row in form().items():
            np.testing.assert_allclose(table[name], row, atol=1e-4, err_msg=name)

    def test_a_smooth_line_goes_through_its_keys_and_past_none(self):
        keys = [[0, 0], [1, 3], [2, 3], [4, 1]]
        line = smooth(keys, np.linspace(0, 4, 81))
        np.testing.assert_allclose(smooth(keys, np.array([0, 1, 2, 4])), [0, 3, 3, 1], atol=1e-9)
        self.assertLessEqual(line.max(), 3 + 1e-9)

    def test_touches_with_its_belly_and_its_handles_end_only(self):
        spoon = Spoon()
        end, belly = spoon.rest.touches
        self.assertLess(end[0], -4)
        self.assertAlmostEqual(belly[0], 29, delta=1.5)
        body = spoon.lying("left", (0, 0, 0))[0].points
        self.assertAlmostEqual(body[:, 2].min(), 0, delta=0.01)
        between = spoon.parts[0].points[:, 0]
        self.assertGreater(body[(between > 0) & (between < 20), 2].min(), 0.5)

    def test_leans_more_the_deeper_its_bowl_is(self):
        leans = [Spoon(deep).rest.turned for deep in SPOON["tried"]]
        self.assertEqual(leans, sorted(leans))

    def test_rolled_to_a_side_its_weight_goes_up_so_it_rolls_back(self):
        spoon = Spoon()
        for by in (-20, -5, 5, 20):
            self.assertGreater(spoon.rolled(by).high, spoon.rest.high, by)

    def test_a_solid_slab_weighs_what_it_is(self):
        flat = np.full(11, 1.0)
        rows = {"at": np.linspace(0, 10, 11), "wide": 2 * flat, "under": flat, "over": flat}
        rows |= {"hollow": 0 * flat, "lip": flat, "deep": 0 * flat}
        much, middle = weighed(rows)
        self.assertAlmostEqual(much, np.pi * 2 * 1 * 10)
        np.testing.assert_allclose(middle, (5, 0, 0), atol=1e-9)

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
