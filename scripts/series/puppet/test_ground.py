"""<venv>/bin/python -m unittest discover -s scripts/series/puppet -p "test_*.py" """

import copy
import json
import sys
import unittest
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np
from mathutils import Vector

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE / "cloth")]
from ground import Ground
from limbs import kneel
from outline import simplified, traced
from steps import in_the_middle, stepped
from wear import Wearing


def act(name: str) -> dict:
    return json.loads((HERE / "cloth" / "acts" / f"{name}.json").read_text())


CRAWL, SITS = act("pyranda-crawls-on-its-knees"), act("pyranda-sits-on-the-floor")


class Kneeling(unittest.TestCase):
    def test_says_how_much_too_far_or_too_near_the_hip_is(self):
        for high, off in ((4, 0), (6, 2), (3, -1)):
            hip = Vector((0, 0, 5 + high))
            bent = kneel(hip, Vector((0, 0, 5)), 4, 4, Vector((-1, 0, 0)))
            self.assertAlmostEqual(bent.short, off)
            self.assertEqual(tuple(bent.joints[2]), (-4, 0, 5))


class Crawling(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.it = Wearing(CRAWL)
        cls.lasts = CRAWL["steps"]["lasts"]

    def test_every_limb_reaches_in_every_frame(self):
        for frame in range(self.it.keys[-1]["at"] + 1):
            self.assertEqual(self.it.figure_in(frame).refused, [], f"frame {frame}")

    def test_what_is_on_the_floor_does_not_slide(self):
        # (Over the first step the near mitt and the far knee carry it.)
        for name, end in (("armL", 2), ("legR", 1)):
            spots = [self.it.figure_in(f).limbs[name][end] for f in range(self.lasts + 1)]
            for spot in spots:
                self.assertLess((spot - spots[0]).length, 0.01, name)

    def test_the_next_step_is_the_mirror_of_this_one(self):
        keys = stepped(CRAWL)["keys"]
        first, second = keys[0]["figure"], keys[2]["figure"]
        ahead = CRAWL["steps"]["ahead"]
        line = first["hips"][1]
        x, y, up = first["paws"]["L"]["sole"]
        self.assertEqual(second["paws"]["R"]["sole"], [x + ahead, 2 * line - y, up])
        self.assertEqual(second["roots"]["hipL"], first["roots"]["hipR"])

    def test_in_another_place_it_is_the_same_pose_under_the_eye(self):
        here = self.it.figure_in(50)
        there = Wearing(in_the_middle(CRAWL, "roof-near")).figure_in(50)
        a, b = Ground(here), Ground(there)
        along = (b.spot.x - b.view.eye[0]) / b.view.true
        self.assertAlmostEqual(along, CRAWL["steps"]["ahead"] / 2, places=3)
        for name in ("armL", "legR"):
            for one, other in zip(here.limbs[name], there.limbs[name], strict=True):
                apart = (one - a.spot) / a.view.true - (other - b.spot) / b.view.true
                self.assertLess(apart.length, 0.01, name)

    def test_only_opposite_limbs_carry_it_between_two_landings(self):
        found = {it["part"] for it in Ground(self.it.figure_in(50)).contacts()}
        self.assertLessEqual({"near mitt", "far knee"}, found)
        self.assertTrue(found.isdisjoint({"far mitt", "near knee"}))


class Sitting(unittest.TestCase):
    def test_seat_soles_and_tail_are_on_one_floor(self):
        found = {it["part"]: it for it in Ground(Wearing(SITS).figure_in(0)).contacts()}
        for part in SITS["on_the_floor"]["0"]:
            self.assertLess(abs(found[part]["over"]), 0.3, part)

    def test_lifted_off_the_floor_nothing_touches(self):
        pose = Wearing(copy.deepcopy(SITS))
        figure = pose.keys[0]["figure"]
        figure["hips"][2] += 3
        for foot in figure["feet"].values():
            foot["sole"][2] = 3
        found = [it["part"] for it in Ground(pose.figure_in(0)).contacts()]
        self.assertEqual(found, [])


class AnOutline(unittest.TestCase):
    def test_of_a_block_is_its_corners(self):
        there = np.zeros((20, 30), bool)
        there[5:12, 8:25] = True
        corners = {tuple(int(v) for v in p) for p in simplified(traced(there), 0.5)}
        self.assertLessEqual({(8, 5), (24, 5), (24, 11), (8, 11)}, corners)
        self.assertLessEqual(len(corners), 5)

    def test_of_nothing_is_said(self):
        with self.assertRaisesRegex(ValueError, "shows nothing"):
            traced(np.zeros((4, 4), bool))


if __name__ == "__main__":
    unittest.main()
