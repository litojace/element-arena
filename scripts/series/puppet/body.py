"""A figure from its measures (builds.json) and a pose: where its neck is, how
its body and head lean, and what its paws, feet and ears touch."""

import json
from math import radians
from pathlib import Path

import numpy as np
from mathutils import Matrix, Vector

import things
from chain import SHARPEST, through_itself, wind
from checks import GIVES, GIVES_ITSELF
from limbs import bend, kneel
from shapes import Part, ellipsoid, tube
from squash import LONGEST, TRUE, kept, too_much

BUILDS = json.loads((Path(__file__).parent / "builds.json").read_text())
BUILDS.pop("//")
#: Which way it looks: degrees about the upright.
FACES = {"camera": 0, "left": -90, "right": 90, "away": 180}
#: How much further than its middle a folded ear reaches, of its half height.
FOLDS = 0.6
SIDES = {"L": -1, "R": 1}
#: What is drawn as one curled line: a tail; and of Shadopus the arm it keeps out
#: of sight and its four legs, on each side an outer and an inner one.
CURLS = ("tail", "eighth", "legLo", "legLi", "legRi", "legRo")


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

    def __init__(self, view, faces: dict, pose: dict, held=()):
        self.view, self.faces, self.pose = view, dict(faces), pose
        self.who = pose["who"]
        self.build = BUILDS[self.who]
        self.parts: list[Part] = []
        self.limbs: dict[str, list[Vector]] = {}
        self.squash = pose.get("squash", {})
        longest = LONGEST | self.build.get("longest", {})
        if "gag" in pose:
            longest |= self.build.get("longestInAGag", {})
        self.refused = too_much(self.squash, longest)
        self.notes = [
            f"meant: {name} at {long} of its length" for name, long in self.squash.items()
        ]
        self.scale = kept(self.squash.get("body", 1), 2)
        self.head_scale = kept(self.squash.get("head", 1), 2)
        body = dict(pose.get("body", {}))
        self.looks = body.pop("faces", "camera")
        around = Matrix.Rotation(radians(FACES.get(self.looks, self.looks)), 3, "Z")
        self.turned = around @ turned_by(**body)
        if "hips" in pose:
            self.unit = view.true
            hips = Vector((0, 0, self.build["hip"][2])) * self.scale * self.unit
            self.neck = view.room(pose["hips"]) - self.turned @ hips
        else:
            self.neck = view.spot(pose["neck"])
            self.unit = pose["drawn"] * view.unit_at(self.neck.y)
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
            if "leg" in self.build:
                self._leg(side)
            if "ear" in self.build:
                self._ear(side)
            elif side in pose.get("ears", {}):
                raise ValueError(f"ears: {self.who} has none, but the pose has its {side}")
        for name in CURLS:
            self._curl(name)
        for it in self.build.get("more", []):
            self._more(**it)
        for it in pose.get("holds", []):
            self._hold(it)

    # Where things are.

    def spot(self, it: dict) -> Vector:
        """A joint's place: in the room, seen at `film` and so deep, or from
        the neck."""
        return self.at(it["body"]) if "body" in it else self.view.spot(it)

    def touch(self, it: dict, thick: float) -> Vector:
        """Where a limb's end is that is `thick` round and touches a side; on
        the bag `at` is degrees round it from its front, and up."""
        if "sole" in it:
            return self.view.room(it["sole"]) + Vector((0, 0, thick * self.unit))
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
        return self.faces[it["on"]].touched(it["at"], thick * self.unit)

    def _wrapped(self, it: dict, thick: float) -> list[Vector]:
        """The middle line of a soft end that goes on round a round thing by
        `wraps` degrees; `heel`, so many the other way."""
        if not isinstance(round := self.faces.get(it.get("on")), things.Round):
            raise ValueError(f"wraps: {it.get('on')!r} is nothing round")
        heel = it.get("heel", 0)
        begins = (it["at"][0] - heel, it["at"][1])
        return round.round_it(begins, thick * self.unit, it["wraps"] + heel)

    def _root(self, joint: str, side: str) -> Vector:
        """A shoulder or a hip: its own, or where the pose has it drawn up or
        forward (`roots`, from the neck, as on its right); `hipL` for one alone."""
        roots = self.pose.get("roots", {})
        own = roots.get(joint + side, roots.get(joint, self.build[joint]))
        return self.at(self._own(side, own))

    def at(self, own) -> Vector:
        """A spot on its body, given from the neck in rig units."""
        return self.neck + self.turned @ (Vector(own) * self.scale) * self.unit

    def on_head(self, own) -> Vector:
        """The same on its head, from where that has its neck."""
        return self.head_at + self.head_turned @ (Vector(own) * self.head_scale) * self.unit

    def _add(self, name, color, made, soft=False):
        color = tuple(self.build["colors"][color])
        self.parts.append(Part(name, self.who, color, *made, soft=soft))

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
        ratio = self.unit / self.view.true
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

    def _wound(self, name: str, arm: dict, root: Vector, it: dict, toward: Vector) -> list:
        """A tentacle to where `it` touches, `by` the spots it lies on."""
        long = self.squash.get(name, 1)
        half = arm["half"] / np.sqrt(long)
        bone = arm["long"] / arm["bones"] * long * self.unit
        by = [self.touch(spot, half) for spot in it.get("by", [])]
        wound = wind(root, self.touch(it, half), by, bone, arm["bones"], toward)
        self._reach(name, wound, bone * arm["bones"])
        if wound.off > GIVES * self.unit:
            self.refused.append(
                f"{name} stays {wound.off / self.unit:.1f} rig units off a spot it should lie on"
            )
        if wound.sharpest > SHARPEST:
            self.refused.append(
                f"{name} bends {wound.sharpest:.0f} degrees in one joint; it is drawn with {SHARPEST} at most"
            )
        deep = through_itself(wound.joints, half * self.unit) / self.unit
        if deep > GIVES_ITSELF:
            self.refused.append(f"{name} goes through itself, {deep:.1f} rig units deep")
        return wound.joints

    def _tentacle_arm(self, side: str):
        """Named as an arm of two bones is: its half at the body, and its end."""
        arm, it = self.build["arm"], self.pose["paws"][side]
        root = self.at(self._own(side, self.build["shoulder"]))
        toward = self.turned @ Vector(it.get("elbow", (SIDES[side] * 0.8, 0, -0.6)))
        joints = self._wound(f"arm{side}", arm, root, it, toward)
        half = arm["half"] * self.unit / np.sqrt(self.squash.get(f"arm{side}", 1))
        middle = len(joints) // 2
        self._add(f"upperArm{side}", "limb", tube(joints[: middle + 1], half))
        self._add(f"forearm{side}", "limb", tube(joints[middle:], half))

    def _arm(self, side: str):
        arm = self.build["arm"]
        if "bones" in arm:
            return self._tentacle_arm(side)
        long = self.squash.get(f"arm{side}", 1)
        upper, fore = (arm[k] * self.unit * long for k in ("upper", "fore"))
        half = arm["half"] * self.unit / np.sqrt(long)
        root = self._root("shoulder", side)
        it = self.pose["paws"][side]
        end = self.touch(it, arm["half"])
        toward = self.turned @ Vector(it.get("elbow", (SIDES[side] * 0.8, 0.3, -0.6)))
        bent = bend(root, end, upper, fore, toward)
        self._reach(f"arm{side}", bent, upper + fore)
        a, b, c = bent.joints
        self._add(f"upperArm{side}", "limb", tube([a, b], half))
        # (A mitt that closes over something round is that arm's own end.)
        mitt = self._wrapped(it, arm["half"])[1:] if "wraps" in it else []
        self._add(f"forearm{side}", "limb", tube([b, c, *mitt], half * 1.02))
        if "claws" in arm:
            tip = c + (c - b).normalized() * (half + arm["claws"] * self.unit)
            self._add(f"claws{side}", "claws", tube([c, tip], half * 0.6))

    def _hold(self, it: dict):
        """A thing in a paw goes where the paw is."""
        if it["is"] not in things.IN_PAW:
            raise ValueError(f"holds: no paw holds {it['is']!r}, only {', '.join(things.IN_PAW)}")
        elbow, paw = self.limbs[f"arm{it['paw']}"][-2:]
        fore = (paw - elbow).normalized()
        self.parts += things.IN_PAW[it["is"]](paw, fore, self.unit, it)

    def _more(self, name, color, on, at, half, both=False, turned=(0, 0, 0), soft=False):
        """What only this champion has: a round part on its head or its body;
        `both` for one on either side, as it is on its right; `soft` for cloth."""
        spot, frame = (self.on_head, self.head_turned) if on == "head" else (self.at, self.turned)
        for side in SIDES if both else ("",):
            own = self._own(side, at) if side else at
            mirror = SIDES.get(side, 1)
            way = turned_by(turned[0] * mirror, turned[1], turned[2] * mirror)
            made = ellipsoid(spot(own), self._half(half), frame @ way)
            self._add(f"{name}{side}", color, made, soft)

    def _leg(self, side: str):
        leg, foot = self.build["leg"], self.build["foot"]
        upper, fore = (leg[k] * self.unit * leg["longest"] for k in ("upper", "fore"))
        root = self._root("hip", side)
        it = self.pose["feet"][side]
        if "knee" in it:
            return self._kneels(side, root, it["knee"], upper, fore)
        ankle = self.touch(it, foot["half"][2])
        bent = bend(root, ankle, upper, fore, self.turned @ Vector((0, -1, 0)))
        self._reach(f"leg{side}", bent, upper + fore)
        a, b, c = bent.joints
        self._add(f"leg{side}", "limb", tube([a, b, c], leg["half"] * self.unit))
        if "wraps" in it:
            # (A soft foot, its sole all along what it holds: heel, ankle, toes.)
            line = self._wrapped(it, foot["half"][2])
            thick = foot["half"][2] * self.unit
            self._add(f"foot{side}", "limb", tube(line, thick))
            return
        flat = self.turned if it.get("hangs") else _upright(self.turned)
        own = Vector((SIDES[side] * foot.get("out", 0), -foot["ahead"], 0))
        middle = c + flat @ own * self.unit
        self._add(f"foot{side}", "limb", ellipsoid(middle, self._half(foot["half"]), flat))

    def _kneels(self, side: str, hip: Vector, under, upper: float, fore: float):
        """On its knee, `under` it the room's spot; the shin and the back of the
        foot lie on the floor behind it."""
        half, foot = self.build["leg"]["half"] * self.unit, self.build["foot"]
        knee = self.view.room(under) + Vector((0, 0, half))
        flat = _upright(self.turned)
        back = flat @ Vector((0, 1, 0))
        bent = kneel(hip, knee, upper, fore, back)
        self.limbs[f"leg{side}"] = bent.joints
        off = bent.short / self.unit
        if abs(off) > GIVES:
            how = "too far from" if off > 0 else "too near"
            self.refused.append(
                f"leg{side} cannot kneel: its hip is {abs(off):.1f} rig units {how} that knee"
            )
        self._add(f"leg{side}", "limb", tube(bent.joints, half))
        middle = bent.joints[2] + back * foot["ahead"] * self.unit
        middle.z = knee.z - half + foot["half"][2] * self.unit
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

    def _curl(self, name: str):
        """Stiff as it is drawn; or, `reaches`, where it touches if it is an arm.
        The eighth arm is only there when the pose asks for it."""
        reaches, asked = self.pose.get("reaches", {}).get(name), self.pose.get(name)
        if name not in self.build:
            if reaches is not None or asked is not None:
                raise ValueError(f"{name}: {self.who} has none, but the pose has it")
            return
        own = self.build[name]
        it = {**self.build[own["like"]], **own} if "like" in own else own
        if reaches is not None:
            if "bones" not in it:
                raise ValueError(f"reaches: the {name} of {self.who} is no arm")
            way = self.turned @ Vector(reaches.get("elbow", (0, 1, 0)))
            joints = self._wound(name, it, self.at(it["root"]), reaches, way)
            half = it["half"] * self.unit / np.sqrt(self.squash.get(name, 1))
            self._add(name, it.get("color", "tail"), tube(joints, half))
        elif name != "eighth" or asked is not None:
            self._curled(name, it, asked or {})
        else:
            self.notes.append(f"its {name} arm is folded behind it, out of sight")

    def _curled(self, name: str, tail: dict, asked: dict):
        """It rises in one plane, `turn` degrees about its spine from its own
        left side toward its back; `lift` degrees up about its root."""
        if "lies" in asked:
            return self._trails(name, tail, asked)
        turn = radians(asked.get("turn", tail.get("turn", 25)))
        lift = radians(asked.get("lift", 0))
        root = Vector(tail["root"])
        line = [root]
        for out, up in tail["line"]:
            far = out * np.cos(lift) - up * np.sin(lift)
            high = out * np.sin(lift) + up * np.cos(lift)
            line.append(root + Vector((far * np.cos(turn), far * np.sin(turn), high)))
        eased = _eased([self.at(p) for p in line])
        self._add(name, tail.get("color", "tail"), tube(eased, tail["half"] * self.unit))

    def _trails(self, name: str, tail: dict, asked: dict):
        """A soft tail (../tails) straight behind it: `lies`, its middle line from
        its root, [back, up] in the room however its body leans; `half`, half as
        thick as it is at each of them."""
        root, flat = self.at(tail["root"]), _upright(self.turned)
        line = [root + flat @ Vector((0, back, up)) * self.unit for back, up in asked["lies"]]
        half = np.multiply(asked["half"], self.unit)
        self._add(name, tail.get("color", "tail"), tube(line, half))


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
