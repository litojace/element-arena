"""python sizes_test.py: one scale a picture, and shade as wide as the feet (make.sh runs it first)."""
import os
import tempfile
import unittest

import numpy as np
from cutbox import AIR
from PIL import Image
from sizes import DRAWING, sized


def drawn(folder, name, tall, feet):
    """A body 400 px wide and `tall`, on feet from and to these px of its width."""
    a = np.zeros((2400, 2400, 4), np.uint8)
    a[2000 - tall:1900, 1000:1400, 3] = 255
    for first, last in feet:
        a[1900:2000, 1000 + first:1000 + last, 3] = 255
    Image.fromarray(a, "RGBA").save(os.path.join(folder, name + ".png"))


class Sizes(unittest.TestCase):
    def setUp(self):
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.cuts = folder.name
        drawn(self.cuts, "turtle", 400, [(0, 100), (300, 400)])
        drawn(self.cuts, "hopper", 800, [(300, 400)])

    def figures(self, *figures):
        return sized({"size": .5, "figures": list(figures)}, self.cuts)["figures"]

    def test_one_scale_for_all(self):
        turtle, hopper = self.figures({"cut": "turtle"}, {"cut": "hopper"})
        self.assertAlmostEqual(turtle["tall"], .5 * (400 + AIR) / DRAWING, 3)
        self.assertAlmostEqual(hopper["tall"] - turtle["tall"], .5 * 400 / DRAWING, 3)

    def test_the_shade_is_as_wide_as_the_feet(self):
        (middle, half), = (f["soles"] for f in self.figures({"cut": "turtle"}))
        self.assertAlmostEqual(middle, 0, 2)
        self.assertAlmostEqual(half, 200 / (400 + AIR), 2)

    def test_it_is_under_the_foot_that_stands(self):
        right, left = (f["soles"][0] for f in self.figures({"cut": "hopper"}, {"cut": "hopper", "flip": True}))
        self.assertGreater(right, .1)
        self.assertAlmostEqual(left, -right, 6)


if __name__ == "__main__":
    unittest.main()
