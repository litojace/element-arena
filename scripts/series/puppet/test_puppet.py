"""<venv>/bin/python -m unittest discover -s scripts/series/puppet -p "test_*.py" """

import copy
import json
import sys
import unittest
from math import pi
from pathlib import Path

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
import checks
from film_view import FRAME, FilmView
from limbs import SHARPEST, bend
from puppet import work_out
from shapes import Part, block, ellipsoid
from squash import kept, too_much


def pose(name: str) -> dict:
    return json.loads((HERE / "poses" / f"{name}.json").read_text())


def solid(name, made):
    return checks.Solid(Part(name, name, (0, 0, 0), *made))


class TheCamera(unittest.TestCase):
    def test_blender_sees_a_spot_where_the_film_draws_it(self):
        scene = bpy.context.scene
        scene.render.resolution_x, scene.render.resolution_y = FRAME
        for place, look in (("treehouse", (605, 478, 5.27)), ("doorway", (679, 464, 3.5))):
            view = FilmView(place, dict(zip(("x", "y", "zoom"), look)))
            camera = view.camera()
            bpy.context.view_layer.update()
            for spot, depth in (((620, 466), -17), ((560, 568), 66), ((700, 520), 0)):
                at = view.world(spot, depth)
                seen = world_to_camera_view(scene, camera, at)
                x, y = view.pixel(at)
                self.assertAlmostEqual(seen.x * FRAME[0], x, delta=0.1)
                self.assertAlmostEqual((1 - seen.y) * FRAME[1], y, delta=0.1)
                for a, b in zip(view.film(at), spot):
                    self.assertAlmostEqual(a, b, places=2)


class ALimb(unittest.TestCase):
    def test_never_grows_and_says_how_much_it_lacks(self):
        bent = bend(Vector((0, 0, 0)), Vector((20, 0, 0)), 7, 7, Vector((0, 0, -1)))
        self.assertAlmostEqual(bent.short, 6)
        self.assertAlmostEqual(bent.joints[2].length, 14, places=4)

    def test_keeps_both_bones_and_bends_to_its_side(self):
        end = Vector((8, 3, 0))
        a, b, c = bend(Vector((0, 0, 0)), end, 7, 6, Vector((0, 0, -1))).joints
        self.assertAlmostEqual((b - a).length, 7, places=4)
        self.assertAlmostEqual((c - b).length, 6, places=4)
        self.assertLess((c - end).length, 1e-4)
        self.assertLess(b.z, 0)

    def test_folds_no_further_than_an_elbow_does(self):
        a, b, c = bend(Vector((0, 0, 0)), Vector((0.5, 0, 0)), 7, 7, Vector((0, 0, -1))).joints
        self.assertAlmostEqual((b - a).angle(c - b) * 180 / pi, SHARPEST, delta=0.1)


class PassingThrough(unittest.TestCase):
    def test_is_measured_and_apart_is_none(self):
        crate = solid("crate", block((0, 0, 0), (10, 10, 10)))
        ball = lambda x: solid("ball", ellipsoid(Vector((x, 5, 5)), (3, 3, 3), Matrix.Identity(3)))
        self.assertAlmostEqual(checks.deepest(crate, ball(11)), 2, delta=0.15)
        self.assertEqual(checks.deepest(crate, ball(13.5)), 0)


class Squash(unittest.TestCase):
    def test_keeps_the_volume(self):
        for long in (0.8, 1, 1.25):
            self.assertAlmostEqual(np.prod(kept(long, 2)), 1, places=5)

    def test_has_limits_and_names_unknown_parts(self):
        self.assertEqual(too_much({"body": 1.25, "armL": 1.1, "earR": 0.8}), [])
        self.assertIn("armL", too_much({"armL": 1.2})[0])
        self.assertIn("nose", too_much({"nose": 1.1})[0])


class Poses(unittest.TestCase):
    def test_the_drawings_are_refused_and_the_worked_out_ones_stand(self):
        for path in sorted((HERE / "poses").glob("*.json")):
            report = work_out(pose(path.stem))[3]
            bad = report["refused"] + report["through"] + report["apart"]
            with self.subTest(path.stem):
                self.assertEqual(bool(bad), path.stem.endswith("-drawn"), bad)

    def test_a_paw_out_of_reach_is_refused(self):
        far = copy.deepcopy(pose("ear-d-puppet"))
        far["figure"]["paws"]["L"]["at"] = [0, 4]
        self.assertTrue(any("armL cannot reach" in line for line in work_out(far)[3]["refused"]))

    def test_a_hip_left_behind_by_a_lifted_body_is_refused(self):
        lifted = copy.deepcopy(pose("ear-d-puppet"))
        view, figure, _, _ = work_out(lifted)
        hip = view.film(figure.at((-7.3, 0, -29.5)))
        lifted["figure"]["joints"] = {"hipL": {"film": hip}}
        self.assertEqual(work_out(lifted)[3]["bared"], [])
        x, y = lifted["figure"]["neck"]["film"]
        lifted["figure"]["neck"]["film"] = [x, y - 8]
        bared = work_out(lifted)[3]["bared"]
        self.assertEqual([it["joint"] for it in bared], ["hipL"])
        self.assertGreater(bared[0]["short"], 1)

    def test_a_joint_it_does_not_know_is_named(self):
        wrong = copy.deepcopy(pose("ear-d-puppet"))
        wrong["figure"]["joints"] = {"kneeL": {"film": [600, 500]}}
        with self.assertRaisesRegex(ValueError, "kneeL"):
            work_out(wrong)

    def test_a_side_that_is_not_there_is_named(self):
        wrong = copy.deepcopy(pose("ear-d-puppet"))
        wrong["figure"]["paws"]["L"]["on"] = "shelf.top"
        with self.assertRaisesRegex(ValueError, "shelf.top.*lid.top"):
            work_out(wrong)


if __name__ == "__main__":
    unittest.main()
