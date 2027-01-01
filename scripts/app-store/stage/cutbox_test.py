"""python cutbox_test.py: a cut-out keeps its whole glow (make.sh runs it first)."""
import unittest

import numpy as np
from cutbox import edge_alpha, measured
from PIL import Image


def drawn(glow, side=600):
    """A body of 100 px in the middle, a soft round glow of this radius on its right side."""
    y, x = np.mgrid[:side, :side]
    a = np.clip(90 * (1 - np.hypot(x - 340, y - 300) / glow), 0, 90)
    a[250:350, 250:350] = 255
    im = np.zeros((side, side, 4), np.uint8)
    im[..., 3] = a
    return Image.fromarray(im, "RGBA")


class CutBox(unittest.TestCase):
    def test_no_alpha_on_the_box_edge(self):
        for glow in (40, 120, 200):
            self.assertEqual(edge_alpha(measured(drawn(glow), "drawn").art), 0, glow)

    def test_a_glow_does_not_change_the_body(self):
        sizes = {(b[2] - b[0], b[3] - b[1]) for b in (measured(drawn(g), "drawn").body for g in (40, 120, 200))}
        self.assertEqual(len(sizes), 1)

    def test_a_drawing_cut_by_its_canvas_is_refused(self):
        with self.assertRaises(SystemExit):
            measured(drawn(400), "drawn")


if __name__ == "__main__":
    unittest.main()
