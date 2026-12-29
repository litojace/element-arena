"""<venv>/bin/python -m unittest discover -s scripts/series/block-out -p "test_*.py"

Where spots and shadows land, held to the arithmetic of the films' own
perspective (engine/perspective.ts) and of a light far away."""

import sys
import unittest
from math import cos, radians, sin, tan
from pathlib import Path

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
from block_out import work_out

EYE = {"x": 606, "y": 288, "foot": 580, "far": 900}
FLOOR = {"name": "floor", "shape": "block", "at": [0, 0, -10], "size": [2000, 1600, 10]}
POST = {"name": "post", "shape": "block", "at": [30, -60, 0], "size": [40, 40, 70]}


def drawn(across, toward, up):
    """`seenFrom` of engine/perspective.ts."""
    near = 1 / (1 - toward / EYE["far"])
    return [EYE["x"] + across * near, EYE["y"] + (EYE["foot"] - up - EYE["y"]) * near]


class BlockOut(unittest.TestCase):
    def near(self, found, asked, within=0.1):
        for a, b in zip(found, asked, strict=True):
            self.assertAlmostEqual(a, b, delta=within)

    def test_a_spot_lands_where_the_film_draws_it(self):
        spot = [80, 120, 40]
        for camera in ({"x": 606, "y": 452, "zoom": 3}, {"x": 625, "y": 535, "zoom": 6}):
            mark = work_out(
                {"eye": EYE, "camera": camera, "things": [FLOOR], "marks": {"it": spot}}
            )["marks"]["it"]
            self.near(mark["film"], drawn(*spot))
            pixel = [540 + (drawn(*spot)[0] - camera["x"]) * camera["zoom"]]
            pixel.append(960 + (drawn(*spot)[1] - camera["y"]) * camera["zoom"])
            self.near(mark["pixel"], pixel, 1)

    def test_a_shadow_falls_away_from_the_light(self):
        light = {"aside": 8, "up": 20}
        found = work_out({"eye": EYE, "light": light, "things": [FLOOR, POST], "shadows": ["post"]})
        fell = found["shadows"]["post"]["front left top"]
        long = 70 / tan(radians(20))
        self.near(fell["room"], [10 - long * sin(radians(8)), -40 + long * cos(radians(8)), 0], 0.5)
        self.assertEqual(fell["on"], "floor")
        foot = found["shadows"]["post"]["front left foot"]
        self.near(foot["room"], [10, -40, 0], 0.5)

    def test_it_says_what_hides_a_spot_and_sees_through_glass(self):
        marks = {"behind": [30, -120, 30], "beside": [120, -120, 30]}
        for clear, by in ((0, "post"), (0.8, None)):
            things = [FLOOR, {**POST, "clear": clear}]
            found = work_out({"eye": EYE, "things": things, "marks": marks})["marks"]
            self.assertEqual(found["behind"]["hiddenBy"], by)
            self.assertIsNone(found["beside"]["hiddenBy"])

    def test_a_free_eye_has_what_it_looks_at_in_the_middle(self):
        eye = {"at": [0, 300, 400], "to": [0, 0, 0], "far": 1000}
        found = work_out({"eye": eye, "things": [FLOOR], "marks": {"it": [0, 0, 0.5]}})["marks"]
        self.near(found["it"]["pixel"], [540, 960], 2)

    def test_it_turns_as_the_box_does(self):
        turned = {**POST, "turn": 30}
        found = work_out({"eye": EYE, "things": [FLOOR, turned], "corners": ["post"]})
        seen = found["corners"]["post"]
        # Over 0 its right side comes in sight: its front looks to the picture's left.
        self.assertLess(seen["front right top"]["film"][0], seen["back right top"]["film"][0])
        self.assertIsNone(seen["back right top"]["hiddenBy"])

    def test_it_names_what_is_not_there(self):
        with self.assertRaisesRegex(ValueError, "corners of 'ladder'"):
            work_out({"eye": EYE, "things": [FLOOR], "corners": ["ladder"]})
        with self.assertRaisesRegex(ValueError, "'cone'"):
            work_out({"eye": EYE, "things": [{**POST, "shape": "cone"}]})


if __name__ == "__main__":
    unittest.main()
