"""A figure from its measures (builds.json) and a pose: where its neck is, how
its body and head lean, and what its paws, feet and ears touch."""

import json
from math import radians
from pathlib import Path

import numpy as np
from mathutils import Matrix, Vector

import things
from limbs import bend
from shapes import Part, ellipsoid, tube
from squash import TRUE, kept, too_much

BUILDS = json.loads((Path(__file__).parent / "builds.json").read_text())
#: Which way it looks: degrees about the upright.
FACES = {"camera": 0, "left": -90, "right": 90, "away": 180}
#: How much further than its middle a folded ear reaches, of its half height.
FOLDS = 0.6
#: A champion's height in rig units.
TALL = 85
SIDES = {"L": -1, "R": 1}


def turned_by(lean=0.0, bow=0.0, turn=0.0) -> Matrix:
    """Degrees: `lean` to its own left or right (over 0 is clockwise to one who
    looks at its face), `bow` forward, `turn` about its own spine."""
    return (
        Matrix.Rotation(radians(lean), 3, "Y")
        @ Matrix.Rotation(radians(bow), 3, "X")
        @ Matrix.Rotation(radians(turn), 3, "Z")
    )


class Figure:
    """Its parts, its limbs' joints, and what it can't do."""

    def __init__(self, view, faces: dict, pose: dict, held: list):
        self.view, self.faces, self.pose = view, dict(faces), pose
        self.who = pose["who"]
        self.build = BUILDS[self.who]
        self.parts: list[Part] = []
        self.limbs: dict[str, list[Vector]] = {}
        self.squash = pose.get("squash", {})
        self.refused = too_much(self.squash)
        self.notes = [
            f"meant: {name} at {long} of its length" for name, long in self.squash.items()
        ]
        self.scale = kept(self.squash.get("body", 1), 2)
        self.head_scale = kept(self.squash.get("head", 1), 2)
        self.neck = self.spot(pose["neck"])
        self.unit = pose["drawn"] * view.unit_at(self.neck.y)
        body = dict(pose.get("body", {}))
        looks = body.pop("faces", "camera")
        self.looks = looks
        around = Matrix.Rotation(radians(FACES[looks]), 3, "Z")
        self.turned = around @ turned_by(**body)
        head = dict(pose.get("head", {}))
        own = head.pop("at", None)
        self.head_at = self.spot(own) if own else self.neck
        self.head_turned = around @ turned_by(**head)
        self._size()
        for it in held:
            parts, *self.bag = things.bag(self, it)
            self.parts += parts
        self._torso()
        self._head()
        for side in SIDES:
            self._arm(side)
            self._leg(side)
            self._ear(side)
        self._tail()

    # Where things are.

    def spot(self, it: dict) -> Vector:
        """A joint's place: seen at `film` and so deep, or from the neck."""
        if "body" in it:
            return self.at(it["body"])
        return self.view.world(it["film"], it["depth"])

    def touch(self, it: dict, thick: float) -> Vector:
        """Where a limb's end is that is `thick` round and touches a side; on
        the bag `at` is degrees round it from its front, and up."""
        if "on" not in it:
            return self.spot(it)
        if it["on"] == "bag":
            middle, (wide, deep) = self.bag
            side, up = radians(it["at"][0]), it["at"][1]
            spot = Vector((wide * np.sin(side), -deep * np.cos(side), up))
            out = Vector((np.sin(side) / wide, -np.cos(side) / deep, 0)).normalized()
            return middle + self.turned @ (spot + out * thick) * self.unit
        if it["on"] not in self.faces:
            raise ValueError(
                f"nothing here has the side {it['on']!r}; there are {', '.join(self.faces) or 'none'}"
            )
        face = self.faces[it["on"]]
        return face.spot(*it["at"]) + face.out * thick * self.unit

    def at(self, own) -> Vector:
        """A spot on its body, given from the neck in rig units."""
        return self.neck + self.turned @ (Vector(own) * self.scale) * self.unit

    def on_head(self, own) -> Vector:
        """The same on its head, from where that has its neck."""
        return self.head_at + self.head_turned @ (Vector(own) * self.head_scale) * self.unit

    def _add(self, name, color, made):
        self.parts.append(Part(name, self.who, tuple(self.build["colors"][color]), *made))

    def _half(self, half, scale=TRUE):
        """A part's half sizes as they are in the world."""
        return np.multiply(np.multiply(half, scale), self.unit)

    @staticmethod
    def _own(side: str, own) -> tuple:
        """The same spot on its left or its right."""
        x, y, z = own
        return SIDES[side] * x, y, z

    def drawn_joints(self) -> dict:
        """The hips and shoulders a drawing has somewhere (`joints`, by film
        spots): there, and where this body has them. All as deep as the middle
        of the torso, so that only what is seen counts."""
        depth = self.at(self.build["torso"]["at"]).y
        out = {}
        for name, it in self.pose.get("joints", {}).items():
            joint, side = name[:-1], name[-1]
            if joint not in ("hip", "shoulder") or side not in SIDES:
                raise ValueError(f"joints: {name!r} is none of hipL, hipR, shoulderL, shoulderR")
            own = self.view.film(self.at(self._own(side, self.build[joint])))
            out[name] = self.view.world(it["film"], depth), self.view.world(own, depth)
        return out

    # What it is made of.

    def _size(self):
        """Whether it is drawn as big as the place makes one who is there."""
        place = self.view.place
        level = place["tall"] * self.view.high / TALL
        ratio = self.unit / level
        if abs(ratio - 1) > 0.03:
            self.notes.append(
                f"drawn {abs(ratio - 1):.0%} {'larger' if ratio > 1 else 'smaller'} than one of its size is at that depth"
            )

    def _torso(self):
        it = self.build["torso"]
        self._add(
            "torso",
            "fur",
            ellipsoid(self.at(it["at"]), self._half(it["half"], self.scale), self.turned),
        )

    def _head(self):
        off = (self.head_at - self.neck).length / self.unit
        if off > 1:
            self.notes.append(f"its head is {off:.1f} off its own neck")
        for name in ("head", "snout"):
            it = self.build[name]
            half = self._half(it["half"], self.head_scale)
            self._add(name, "fur", ellipsoid(self.on_head(it["at"]), half, self.head_turned))

    def _reach(self, name, bent, whole):
        self.limbs[name] = bent.joints
        if bent.short > 0.01 * whole:
            self.refused.append(
                f"{name} cannot reach: {bent.short / self.unit:.1f} rig units short of it ({bent.short / whole:.0%} of the limb)"
            )

    def _arm(self, side: str):
        arm = self.build["arm"]
        long = self.squash.get(f"arm{side}", 1)
        upper, fore = (arm[k] * self.unit * long for k in ("upper", "fore"))
        half = arm["half"] * self.unit / np.sqrt(long)
        root = self.at(self._own(side, self.build["shoulder"]))
        it = self.pose["paws"][side]
        end = self.touch(it, arm["half"])
        toward = self.turned @ Vector(it.get("elbow", (SIDES[side] * 0.8, 0.3, -0.6)))
        bent = bend(root, end, upper, fore, toward)
        self._reach(f"arm{side}", bent, upper + fore)
        a, b, c = bent.joints
        self._add(f"upperArm{side}", "limb", tube([a, b], half))
        self._add(f"forearm{side}", "limb", tube([b, c], half * 1.02))

    def _leg(self, side: str):
        leg, foot = self.build["leg"], self.build["foot"]
        upper, fore = (leg[k] * self.unit * leg["longest"] for k in ("upper", "fore"))
        root = self.at(self._own(side, self.build["hip"]))
        it = self.pose["feet"][side]
        ankle = self.touch(it, foot["half"][2])
        bent = bend(root, ankle, upper, fore, self.turned @ Vector((0, -1, 0)))
        self._reach(f"leg{side}", bent, upper + fore)
        a, b, c = bent.joints
        self._add(f"leg{side}", "limb", tube([a, b, c], leg["half"] * self.unit))
        flat = self.turned if it.get("hangs") else _upright(self.turned)
        middle = c + flat @ Vector((0, -foot["ahead"], 0)) * self.unit
        self._add(f"foot{side}", "limb", ellipsoid(middle, self._half(foot["half"]), flat))

    def _ear(self, side: str):
        """Up as it grows; `bent` so many degrees in its own plane; or down so that
        its flat side lies on what it listens at."""
        ear = self.build["ear"]
        # (Its thin way: what is pressed on it makes it flatter and wider.)
        scale = kept(self.squash.get(f"ear{side}", 1), 1)
        root = self.on_head(self._own(side, ear["root"]))
        grown = self.on_head(self._own(side, ear["middle"]))
        half = self._half(ear["half"], scale)
        long = (grown - root).length
        it = self.pose.get("ears", {}).get(side)
        if not it or "bent" in it:
            faces = self.head_turned @ Vector((0, 1, 0))
            bent = Matrix.Rotation(radians((it or {}).get("bent", 0)), 3, faces)
            way = bent @ (grown - root).normalized()
            middle = root + way * long
        else:
            # (It folds at its root, so only how far off that is counts.)
            middle, faces = self.touch(it, half[1] / self.unit), self.faces[it["on"]].out
            way = middle - root
            short = way.length - long - FOLDS * half[2]
            if short > 0:
                self.refused.append(
                    f"ear{side} cannot reach: {short / self.unit:.1f} rig units short of there"
                )
        up = (way - faces * way.dot(faces)).normalized()
        turned = Matrix((faces.cross(up), faces, up)).transposed()
        self._add(f"ear{side}", "ear", ellipsoid(middle, half, turned))

    def _tail(self):
        """It rises in one plane, `turn` degrees about its spine from its own
        left side toward its back."""
        tail = self.build["tail"]
        turn = radians(self.pose.get("tail", {}).get("turn", 25))
        root = Vector(tail["root"])
        line = [root] + [
            root + Vector((out * np.cos(turn), out * np.sin(turn), up)) for out, up in tail["line"]
        ]
        self._add(
            "tail", "tail", tube(_eased([self.at(p) for p in line]), tail["half"] * self.unit)
        )


def _upright(turned: Matrix) -> Matrix:
    """The same way round, not leaning."""
    ahead = turned @ Vector((0, 1, 0))
    ahead.z = 0
    ahead.normalize()
    up = Vector((0, 0, 1))
    return Matrix((ahead.cross(up), ahead, up)).transposed()


def _eased(line: list[Vector], between: int = 5) -> list[Vector]:
    """A round line through those points."""
    points = [line[0]] + line + [line[-1]]
    out = []
    for a, b, c, d in zip(points, points[1:], points[2:], points[3:]):
        for k in np.linspace(0, 1, between, endpoint=False):
            k = float(k)
            out.append(
                (
                    b * 2
                    + (c - a) * k
                    + (a * 2 - b * 5 + c * 4 - d) * k**2
                    + (b * 3 - a - c * 3 + d) * k**3
                )
                * 0.5
            )
    return out + [line[-1]]
