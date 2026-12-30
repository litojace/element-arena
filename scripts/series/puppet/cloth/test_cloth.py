"""What a garment is cut like, and what it meets; no cloth is played here."""

import json
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).parent
sys.path[:0] = [str(HERE), str(HERE.parent)]
import numpy as np
from drawing import _long_ones
from garment import cut_out
from wear import Wearing, is_arm, posed_at

ACTS = {path.stem: json.loads(path.read_text()) for path in sorted((HERE / "acts").glob("*.json"))}


class Cloth(unittest.TestCase):
    def test_every_act_can_be_posed_and_shows_frames_that_it_has(self):
        for name, act in ACTS.items():
            with self.subTest(name):
                Wearing(act)
                last = act["keys"][-1]["at"] + act.get("then", 0)
                self.assertLessEqual(max(act["shows"]), last)

    def test_a_coat_never_meets_an_arm_and_a_sleeve_meets_both_its_halves(self):
        # (The upper arm once went by another name here, and pushed the coat out.)
        met, _ = Wearing(ACTS["pyranda-sits"]).colliders()
        for side in "LR":
            self.assertEqual(
                {name for name in met if is_arm(name, side)}, {f"upperArm{side}", f"forearm{side}"}
            )
        self.assertNotIn("chestnut", met)
        self.assertTrue({"torso", "head", "tail", "legL", "legR"} <= set(met))

    def test_the_hem_is_cut_open_where_the_tail_is_and_nowhere_else(self):
        for tail in (0, 45):
            coat = cut_out("raincoat", tail)
            seams = np.zeros(len(coat.points), int)
            for face in coat.faces:
                seams[list(face)] += 1
            hem = coat.edges["hem"]
            ends = [i for i in hem if seams[i] == 1]
            self.assertEqual(len(ends), 2, f"tail at {tail}")
            middle = coat.points[ends].mean(0)
            # (0 is straight back.)
            self.assertAlmostEqual(abs(np.degrees(np.arctan2(middle[0], middle[1]))), tail, delta=8)

    def test_only_the_neck_and_the_sleeves_are_held(self):
        coat = cut_out("raincoat", 0)
        self.assertTrue((coat.points[coat.held > 0][:, 2] > -15).all())
        for sleeve in coat.sleeves.values():
            self.assertEqual(sleeve.held[0], 1)
            self.assertLess(sleeve.held[sleeve.edges["cuff"]].max(), 0.3)

    def test_between_two_keys_a_pose_goes_over_and_a_missing_part_is_named(self):
        keys = [
            {"at": 0, "figure": {"hips": [0, 0, 10]}},
            {"at": 10, "figure": {"hips": [0, 0, 20]}},
        ]
        self.assertAlmostEqual(posed_at(keys, 5)["hips"][2], 15)
        keys[1]["figure"]["tail"] = {"turn": 0}
        with self.assertRaisesRegex(ValueError, "tail"):
            posed_at(keys, 5)

    def test_a_speck_is_no_fold(self):
        lines = np.zeros((40, 40), bool)
        lines[5, 5:8] = lines[20, 5:30] = True
        kept = _long_ones(lines, 10)
        self.assertFalse(kept[:10].any())
        self.assertTrue(kept[20, 5:30].all())


if __name__ == "__main__":
    unittest.main()
