"""<venv>/bin/python -m unittest discover -s scripts/series/puppet/turn -p "test_*.py"

The solid against what the game draws. What is measured here is read off the
game's own two drawings of Voltkit, front and left; the front's gave the solid
its form, so the left's is the one that proves it."""

import sys
import tempfile
import unittest
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
from form import Form
from path import points_of
from seen import Seen, turned
from shapes import Part
from solids import Round
from turn_round import looked_at, tail_at

#: Read off the game's left view, x and up in art units.
LEFT_VIEW = {
    "nose tip": (-58, 76.1),
    "eyeL": (-52.9, 87.1),
    "eyeR": (-27.8, 87.1),
    "lensL": (-39.2, 116),
    "lensR": (-15.2, 118),
    "belly": (-17.2, 22),
    "wingR tip": (58, 20),
    "tail tip": (55, 72.7),
}
#: How near it has to be, and where the game's two views do not agree on one
#: solid (README.md): its lenses look at us in both, its wing passes its tail.
NEAR = 3.5
APART = {"lensL": 10, "lensR": 11, "wingR tip": 11, "tail tip": 7}


#: One side of a box is enough here: over the left half of its ears.
BOX = [
    {
        "name": "body front",
        "corners": [[-50, -40, 170], [50, -40, 170], [50, -40, 140], [-50, -40, 140]],
    }
]


class AgainstTheGame(unittest.TestCase):
    def test_its_left_view_is_the_solid_at_32(self):
        form = Form("voltkit", tail=tail_at(Form("voltkit").is_, 32))
        for name, (x, up) in LEFT_VIEW.items():
            at = turned(form.places[name], 32)
            with self.subTest(name, solid=at.round(1), game=(x, up)):
                self.assertLess(np.hypot(at[0] - x, at[2] - up), APART.get(name, NEAR))

    def test_left_and_right_are_mirrored(self):
        form = Form("voltkit")
        for name, at in form.places.items():
            if "L" in name:
                other = form.places[name.replace("L", "R")]
                np.testing.assert_allclose(at * (-1, 1, 1), other, atol=1e-6, err_msg=name)


class WhatHidesWhat(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with tempfile.TemporaryDirectory() as folder:
            cls.at = {
                angle: looked_at("voltkit", angle, "balances", BOX, scratch=Path(folder))[1][
                    "parts"
                ]
                for angle in (0, 90)
            }

    def test_from_the_side_the_far_eye_is_gone_and_from_the_front_both_are_whole(self):
        self.assertEqual(self.at[0]["eyeL"]["shown"], 0)
        self.assertGreater(self.at[0]["eyeR"]["shown"], 0.9)
        for eye in ("eyeL", "eyeR"):
            self.assertGreater(self.at[90][eye]["shown"], 0.9)

    def test_the_tail_does_not_cut_the_wing_before_it(self):
        self.assertNotIn("tail", self.at[90]["wingR"].get("behind", []))

    def test_what_stands_behind_the_box_is_told_so(self):
        ear = self.at[90]["earL"]
        self.assertEqual(ear["behind"][0], "box body front")
        self.assertTrue(0.5 < ear["shown"] < 0.8, ear)

    def test_the_eye_is_narrower_from_the_side(self):
        wide = [np.ptp(self.at[angle]["eyeR"]["seen"]["x"]) for angle in (0, 90)]
        self.assertLess(wide[0], 0.75 * wide[1])


class Pieces(unittest.TestCase):
    def test_a_part_with_a_dot_in_its_name_is_refused(self):
        dotted = Part("box.lid", "box", (1, 1, 1), np.zeros((3, 3)), [(0, 1, 2)])
        with self.assertRaisesRegex(ValueError, "box.lid"):
            Seen([dotted], Path("unused.exr"))

    def test_a_path_with_a_letter_it_cannot_read_says_which(self):
        with self.assertRaisesRegex(ValueError, "'A'"):
            points_of("M0 0A5 5 0 0 1 9 9")

    def test_what_lies_on_a_round_is_seen_where_it_was_drawn(self):
        ball = Round(np.array([[0, 10], [10, 0], [0, -10]]), 10, 10)
        x, y, z = ball.on(3, 2)
        self.assertAlmostEqual(x, 3)
        self.assertEqual((z, y < 0), (2, True))


if __name__ == "__main__":
    unittest.main()
