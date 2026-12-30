"""<venv>/bin/python -m unittest discover -s scripts/series/puppet -p "test_*.py" """

import copy
import json
import sys
import unittest
from math import cos, pi, sin
from pathlib import Path

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE))
import checks
import things
from body import BUILDS, Figure
from chain import SHARPEST as SHARPEST_JOINT
from chain import through_itself, wind
from film_view import FRAME, FilmView
from limbs import SHARPEST, bend
from report import REST, faults, work_out
from shapes import Part, block, ellipsoid
from shoulders import armpit, covered
from squash import kept, too_much

HIDDEN = np.nan
#: By way it faces, champion and part: low and high across, low and high over
#: the soles, in rig units.
DRAWN = {
    "camera": {
        "voltkit": {"head": (-26, 26, 26, 68), "capeR": (HIDDEN, 30, 8, 25)},
        "cindrake": {
            "flame": (-19, 17, 57, 95),
            "wingR": (HIDDEN, 26, 19, 34),
            "tail": (HIDDEN, 35, 1, 32),
        },
        "mossloth": {"moss": (-22.5, 22.5, 7, 34), "mossCap": (-16, 15, 60, 73)},
        "coilemur": {
            "head": (-26, 26, 26, 68),
            "earR": (HIDDEN, 31, HIDDEN, 84),
            "tail": (HIDDEN, 36, 3, 43),
            "magnet": (15, 28, 66, 79),
        },
        "shadopus": {
            "head": (-26, 26, 26, 77),
            "tail": (HIDDEN, 31, 7, 36),
            "legRo": (HIDDEN, 21, -3, HIDDEN),
            "legLo": (-21, HIDDEN, -3, HIDDEN),
            "knot": (-34.5, HIDDEN, 34, 51),
        },
    },
    "away": {
        "voltkit": {"tail": (-35, HIDDEN, 0, 39), "capeR": (-30, HIDDEN, 8, 25)},
        "pyranda": {"tail": (-36, HIDDEN, 0, 42), "earR": (-33, HIDDEN, HIDDEN, 82)},
        "cindrake": {
            "flame": (-19, 17, 57, 94),
            "wingR": (-24, HIDDEN, 17, 38),
            "tail": (-37, HIDDEN, 0, 29),
        },
        "mossloth": {
            "moss": (-20, 20, 5.5, 33.5),
            "mossCap": (-16, 15, 60, 73),
            "sprout": (HIDDEN, HIDDEN, HIDDEN, 84),
        },
        "coilemur": {
            "tail": (-39.5, HIDDEN, 1.5, 39),
            "earL": (HIDDEN, 31, HIDDEN, 84),
            "magnet": (-30, -16, 64, 78),
        },
        "shadopus": {
            "head": (-26, 26, 26, 77),
            "tail": (-32, HIDDEN, 6, 34),
            "knot": (HIDDEN, 32, 34, 51),
        },
    },
}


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


class ATentacle(unittest.TestCase):
    #: Its arm as the game draws it from the front (REACH in plush/shadopus.ts).
    DRAWN = tuple(
        Vector((0.43 * x, 0, -0.43 * y))
        for x, y in ((115, 124), (126, 136), (139, 142), (150, 137), (154, 127), (149, 120))
    )

    def wound(self, end, by=(), bone=4.45):
        return wind(self.DRAWN[0], end, list(by), bone, 6, Vector((0, 0, -1)))

    def test_takes_the_drawn_curl(self):
        found = self.wound(self.DRAWN[-1], self.DRAWN[1:-1])
        self.assertLess(found.short, 0.3)
        self.assertLess(found.off, 1)
        self.assertLessEqual(found.sharpest, SHARPEST_JOINT)

    def test_keeps_every_bone_and_says_how_much_it_lacks(self):
        far = self.DRAWN[0] + Vector((30, 0, 0))
        found = self.wound(far)
        for a, b in zip(found.joints, found.joints[1:]):
            self.assertAlmostEqual((b - a).length, 4.45, places=3)
        self.assertAlmostEqual(found.short, 30 - 6 * 4.45, delta=0.05)

    def test_through_itself_is_found_and_the_drawn_curl_is_not(self):
        self.assertEqual(through_itself(list(self.DRAWN), 2.9), 0)
        loop = [Vector((9 * cos(a), 0.2 * a, 9 * sin(a))) for a in np.linspace(0, 7.5, 9)]
        self.assertGreater(through_itself(loop, 2.9), 2)

    def test_across_a_face_is_refused(self):
        rude = copy.deepcopy(pose("trial-wrap-tank-puppet"))
        rude["figures"][0]["paws"]["R"] = {"body": [0, -36, -2], "elbow": [1, -1, 0]}
        found = work_out(rude)[3]["crosses"]
        self.assertIn({"arm": "forearmR", "face": "snout"}, found)


class TheBox(unittest.TestCase):
    def test_is_as_deep_as_the_films_and_never_told_otherwise(self):
        view = FilmView("room", {"middle": [0, 45], "wide": 100})
        parts = things.box(view, {"room": [0, -22.5, 0]})[0]
        wood = next(part for part in parts if part.name == "box").points / view.true
        self.assertAlmostEqual(np.ptp(wood[:, 1]), 45, delta=0.1)
        with self.assertRaisesRegex(ValueError, "leave out `deep`"):
            things.box(view, {"room": [0, 0, 0], "deep": 45})


class PassingThrough(unittest.TestCase):
    def test_is_measured_and_apart_is_none(self):
        crate = solid("crate", block((0, 0, 0), (10, 10, 10)))
        ball = lambda x: solid("ball", ellipsoid(Vector((x, 5, 5)), (3, 3, 3), Matrix.Identity(3)))
        self.assertAlmostEqual(checks.deepest(crate, ball(11)), 2, delta=0.15)
        self.assertEqual(checks.deepest(crate, ball(13.5)), 0)


class Shoulders(unittest.TestCase):
    def setUp(self):
        self.view = FilmView("room", {"middle": [0, 45], "wide": 100})
        self.eye = Vector((self.view.eye[0], -self.view.focal, self.view.high))
        round_one = ellipsoid(self.view.room((0, 0, 45)), (20, 20, 20), Matrix.Identity(3))
        self.torso = checks.Solid(Part("torso", "x", (0, 0, 0), *round_one))

    def across(self, name, low, high):
        """A bar before the torso, up to `high` over its middle."""
        middle = self.view.room((0, 0, 45))
        ends = middle + Vector((-40, -40, low)), middle + Vector((40, -30, high))
        return checks.Solid(Part(name, "x", (0, 0, 0), *block(*ends)))

    def test_an_armpit_is_on_the_torso_under_an_arm_held_out(self):
        middle = self.view.room((0, 0, 45))
        for side in (-1, 1):
            shoulder = middle + Vector((side * 10, 0, 10))
            pit = armpit(self.torso, shoulder, shoulder + Vector((side * 20, 0, 0)), 3)
            off = pit - middle
            self.assertAlmostEqual(off.z, 7, places=3)
            self.assertAlmostEqual(off.x, side * (20**2 - 7**2) ** 0.5, delta=0.4)

    def test_an_arm_that_never_leaves_the_torso_has_it_at_the_elbow(self):
        middle = self.view.room((0, 0, 45))
        pit = armpit(self.torso, middle + Vector((5, 0, 5)), middle + Vector((8, 0, 5)), 3)
        self.assertAlmostEqual((pit - middle).x, 8, places=3)

    def test_the_outline_says_what_is_before_it_and_from_where_to_where(self):
        bare = covered(self.view, [self.torso], self.eye, self.torso)
        self.assertEqual([it["by"] for it in bare], [None])
        runs = covered(self.view, [self.torso, self.across("arm", 2, 40)], self.eye, self.torso)
        self.assertEqual([it["by"] for it in runs], ["arm", None, "arm"])
        middle = self.view.pixel(self.view.room((0, 0, 45)))
        # (From the top by the picture's right: the bare stretch is the lower half.)
        self.assertGreater(runs[1]["from"][0], middle[0])
        self.assertLess(runs[1]["to"][0], middle[0])
        self.assertGreater(runs[1]["from"][1], middle[1] - 30)


class Squash(unittest.TestCase):
    def test_keeps_the_volume(self):
        for long in (0.8, 1, 1.25):
            self.assertAlmostEqual(np.prod(kept(long, 2)), 1, places=5)

    def test_has_limits_and_names_unknown_parts(self):
        self.assertEqual(too_much({"body": 1.25, "armL": 1.1, "earR": 0.8}), [])
        self.assertIn("armL", too_much({"armL": 1.2})[0])
        self.assertIn("nose", too_much({"nose": 1.1})[0])


class TheRod(unittest.TestCase):
    """Voltkit under it: near limbs on our side of it, far ones behind it."""

    def test_near_limbs_cover_it_and_it_covers_the_far_ones(self):
        order = work_out(pose("ep1-rod-puppet"))[3]["order"]
        over = {(it["over"], it["under"]) for it in order if it["share"] == 1}
        for part in ("forearm", "foot"):
            self.assertIn((f"{part}L", "rod"), over)
            self.assertIn(("rod", f"{part}R"), over)

    def test_a_mitt_ends_over_its_top_and_touches_it_all_along(self):
        asked = pose("ep1-rod-puppet")
        view = FilmView(asked["place"], asked["camera"])
        _, sides = things.STANDING["rod"](view, asked["things"][0])
        rod = sides["rod"]
        line = rod.round_it((54, -5), 3, 36)
        self.assertGreater((line[-1] - rod.at).z, 0)
        self.assertAlmostEqual((line[-1] - rod.at).y, 0, places=3)
        for spot in line:
            away = spot - rod.at
            self.assertAlmostEqual(np.hypot(away.y, away.z), rod.wide * rod.unit + 3, places=3)

    def test_nothing_wraps_round_what_is_flat(self):
        asked = pose("ep1-rod-puppet")
        asked["things"].append({"is": "ground", "room": [0, 0, 0], "size": [100, 100]})
        asked["figure"]["paws"]["L"]["on"] = "floor.top"
        with self.assertRaisesRegex(ValueError, "wraps: 'floor.top' is nothing round"):
            work_out(asked)


class Poses(unittest.TestCase):
    def test_what_was_drawn_or_asked_is_refused_and_the_worked_out_ones_stand(self):
        for path in sorted((HERE / "poses").glob("*.json")):
            report = work_out(pose(path.stem))[3]
            bad = faults(report)
            with self.subTest(path.stem):
                self.assertEqual(bool(bad), path.stem.endswith(("-drawn", "-asked")), bad)

    def test_a_paw_out_of_reach_is_refused(self):
        far = copy.deepcopy(pose("ear-d-puppet"))
        far["figure"]["paws"]["L"]["at"] = [0, 4]
        self.assertTrue(any("armL cannot reach" in line for line in work_out(far)[3]["refused"]))

    def test_a_hip_left_behind_by_a_lifted_body_is_refused(self):
        lifted = copy.deepcopy(pose("ear-d-puppet"))
        view, (figure,), _, _ = work_out(lifted)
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

    def test_two_figures_that_pass_through_each_other_are_refused_by_name(self):
        close = copy.deepcopy(pose("ep2-7-row-puppet"))
        close["figures"][2]["hips"][0] -= 15
        found = [set(it["parts"]) for it in work_out(close)[3]["through"]]
        self.assertIn({"pyranda.head", "mossloth.head"}, found)

    def test_a_tail_through_the_floor_is_refused(self):
        low = copy.deepcopy(pose("ep2-8a-pick-puppet"))
        low["figures"][0]["tail"] = {"turn": 80, "lift": -30}
        found = [set(it["parts"]) for it in work_out(low)[3]["through"]]
        self.assertIn({"floor", "tail"}, found)

    def test_a_thing_no_paw_holds_is_named(self):
        wrong = copy.deepcopy(pose("ep2-8a-pick-puppet"))
        wrong["figures"][0]["holds"] = [{"is": "cake", "paw": "R"}]
        with self.assertRaisesRegex(ValueError, "cake.*chestnut"):
            work_out(wrong)

    def test_a_part_that_must_touch_and_is_not_there_is_named(self):
        wrong = copy.deepcopy(pose("ep2-7-row-puppet"))
        wrong["touches"] = [["voltkit.wingL", "floor"]]
        with self.assertRaisesRegex(ValueError, "voltkit.wingL"):
            work_out(wrong)


class Builds(unittest.TestCase):
    def seen(self, who: str, faces: str) -> dict:
        """Of each part of one that just stands: low and high across, low and
        high over the soles, in rig units."""
        view = FilmView("room", {"middle": [0, 45], "wide": 150})
        stands = {**REST, "who": who, "neck": {"room": [0, 0, 40.3]}, "body": {"faces": faces}}
        middle = view.eye[0] / view.true
        out = {}
        for part in Figure(view, {}, stands).parts:
            across, up = part.points[:, 0] / view.true - middle, part.points[:, 2] / view.true
            out[part.name] = (across.min(), across.max(), up.min(), up.max())
        return out

    def test_the_parts_are_where_they_are_drawn(self):
        """Against the 2.0 drawings, as measured in the game's own art, from the
        front and from behind (HIDDEN: the drawing hides that end, or it is
        drawn as one with its twin)."""
        for faces, drawn in DRAWN.items():
            for who, parts in drawn.items():
                made = self.seen(who, faces)
                for name, spans in parts.items():
                    with self.subTest(f"{who}.{name}, {faces}"):
                        off = np.abs(np.subtract(made[name], spans))
                        self.assertLess(np.nanmax(off), 4, made[name])

    def test_one_without_ears_says_so(self):
        view = FilmView("room", {"middle": [0, 45], "wide": 150})
        with self.assertRaisesRegex(ValueError, "shadopus has none"):
            Figure(view, {}, {**REST, "who": "shadopus", "ears": {"L": {"bent": 10}}})

    def test_only_shadopus_may_reach_with_long_arms_and_twice_only_in_a_gag(self):
        view = FilmView("room", {"middle": [0, 45], "wide": 150})
        for who in BUILDS:
            for long, gag, fine in ((1.5, {}, True), (2, {}, False), (2, {"gag": "a scare"}, True)):
                stands = {**REST, "who": who, "squash": {"armL": long}, **gag}
                with self.subTest(f"{who} {long} {gag}"):
                    wrong = [it for it in Figure(view, {}, stands).refused if "squash" in it]
                    self.assertEqual(not wrong, fine and who == "shadopus", wrong)

    def test_the_eighth_arm_is_out_of_sight_until_it_is_asked_for(self):
        view = FilmView("room", {"middle": [0, 45], "wide": 150})
        names = lambda **more: [
            p.name for p in Figure(view, {}, {**REST, "who": "shadopus", **more}).parts
        ]
        self.assertNotIn("eighth", names())
        self.assertIn("eighth", names(eighth={}))
        with self.assertRaisesRegex(ValueError, "eighth: voltkit has none"):
            Figure(view, {}, {**REST, "who": "voltkit", "eighth": {}})

    def test_cloth_gives_way(self):
        view = FilmView("room", {"middle": [0, 45], "wide": 150})
        cape = next(p for p in Figure(view, {}, {**REST, "who": "voltkit"}).parts if p.soft)
        crate = Part("crate", "thing", (0, 0, 0), *block(cape.points.min(0), cape.points.max(0)))
        self.assertEqual(checks.crossings([checks.Solid(cape), checks.Solid(crate)], 1, {}), [])


if __name__ == "__main__":
    unittest.main()
