"""A champion as a solid, from its measures (`<name>.json`): its parts, and the
places on it that a drawing goes by. README.md has what the file says."""

import json
import sys
from dataclasses import dataclass
from math import cos, radians, sin
from pathlib import Path

import numpy as np
from mathutils import Matrix, Vector

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from path import points_of
from shapes import Part, eased, ellipsoid, tube
from solids import Round, coin, joined, sheet_of

#: On the viewer's left and right as it faces us, as the game's armL and armR.
SIDES = {"L": -1, "R": 1}
CALLED = {"L": "Left", "R": "Right"}
#: How thick a lens is, in art units.
LENS = 5
STILL = Matrix.Identity(3)


def color_of(code: str) -> tuple:
    return tuple(int(code[i : i + 2], 16) / 255 for i in (1, 3, 5))


@dataclass
class Frame:
    """From the drawing's own places to the figure's: x, z from between its feet."""

    scale: float
    at: list[float]
    stands: dict

    def spot(self, x: float, y: float) -> np.ndarray:
        return np.array(self.line([[x, y]])[0])

    def line(self, places) -> np.ndarray:
        drawn = np.asarray(places, float) * self.scale + self.at
        return np.stack([drawn[:, 0] - self.stands["x"], self.stands["y"] - drawn[:, 1]], 1)


class Form:
    """`parts` as it faces us; `places`, by name, the ones the table tells."""

    def __init__(self, who: str, arms: str = "rest", tail: float | None = None):
        """`tail`: how far round its tail points, in degrees from the viewer's
        right toward its back; as in the game's front drawing without it."""
        self.who = who
        self.is_ = json.loads((HERE / f"{who}.json").read_text())
        self.frames = {
            name: Frame(it["scale"], it["at"], self.is_["stands"])
            for name, it in self.is_["frames"].items()
        }
        self.parts: list[Part] = []
        self.places: dict[str, np.ndarray] = {}
        #: Parts with no line of ink between them.
        self.one: dict[str, str] = {}
        #: What lies on another part, and on which: it does not hide that one.
        self.lies_on: dict[str, str] = {}
        self.rounds = {name: self._round(name, it) for name, it in self.is_["rounds"].items()}
        for name, it in self.is_.get("balls", {}).items():
            self._ball(name, it)
        for name, it in self.is_.get("patches", {}).items():
            self._patch(name, it)
        for name, it in self.is_.get("bands", {}).items():
            self._band(name, it)
        for name, it in self.is_.get("lenses", {}).items():
            self._lens(name, it)
        for own in ("ears", "scarf", "wings", "legs"):
            if own in self.is_:
                getattr(self, f"_{own}")(self.is_[own])
        if "arms" in self.is_:
            self._arms(self.is_["arms"], arms)
        if "tail" in self.is_:
            self._tail(self.is_["tail"], tail)

    def _add(self, name: str, color: str, made, joined: str | None = None, on: str = ""):
        self.parts.append(Part(name, self.who, color_of(self.is_["colors"][color]), *made))
        self.one[name] = joined or name
        if on or joined:
            self.lies_on[name] = on or joined

    def _spot(self, it: dict, behind: float = 0.0) -> np.ndarray:
        x, z = self.frames[it["frame"]].spot(*it["at"])
        return np.array([x, behind, z])

    def _round(self, name: str, it: dict) -> Round:
        half = self.frames[it["frame"]].line(_outline(it))
        made = Round(half[half[:, 0] >= 0], it["ahead"], it["behind"], it.get("middle", 0))
        self._add(name, it["color"], made.solid(), it.get("with"))
        return made

    def _ball(self, name: str, it: dict):
        scale = self.frames[it["frame"]].scale
        wide, high = (half * scale for half in it["half"])
        middle = self._spot(it, -it["ahead"])
        half = (wide, it["deep"], high)
        self._add(name, it["color"], ellipsoid(Vector(middle), half, STILL), on=it.get("on", ""))
        self.places[f"{name} tip"] = middle - (0, it["deep"], 0)

    def _patch(self, name: str, it: dict):
        frame, on = self.frames[it["frame"]], self.rounds[it["on"]]
        outline = frame.line(_outline(it))
        middle = (outline.min(0) + outline.max(0)) / 2
        back = it.get("back", False)
        self._add(name, it["color"], on.patch(outline, back=back), on=it["on"])
        self.places[name] = on.on(*middle, back=back)

    def _band(self, name: str, it: dict):
        frame, on = self.frames[it["frame"]], self.rounds[it["on"]]

        def height(edge):
            front, side, back = (frame.spot(0, edge[k])[1] for k in ("front", "side", "back"))
            return lambda t: (
                side + ((front if cos(radians(t)) > 0 else back) - side) * cos(radians(t)) ** 2
            )

        self._add(name, it["color"], on.band(height(it["top"]), height(it["bottom"])), on=it["on"])

    def _lens(self, name: str, it: dict):
        frame, on = self.frames[it["frame"]], self.rounds[it["on"]]
        x, z = frame.spot(*it["at"])
        # (`looks`: so much of the way the head is turned there, aside and up.)
        aside, up = it["looks"]
        out = on.out(on.turn_at(x, z), z) * (aside, 1, up)
        out /= np.linalg.norm(out)
        middle, half = on.on(x, z, it["proud"]), it["wide"] * frame.scale
        self._add(name, "rim", coin(middle, out, half, LENS))
        self._add(
            f"{name}Glass", "glass", coin(middle + out, out, half * it["glass"], LENS), on=name
        )
        self.places[name] = middle + out * LENS / 2

    def _ears(self, it: dict):
        """Two dishes at the sides of its head, that look half outward."""
        scale = self.frames[it["frame"]].scale
        at = self._spot(it, it["behind"])
        wide, high = (half * scale for half in it["half"])
        for side, sign in SIDES.items():
            middle = Vector((sign * at[0], at[1], at[2]))
            faces = Matrix.Rotation(radians(sign * it["looksOut"]), 3, "Z")
            self._add(
                f"ear{side}",
                f"ear{CALLED[side]}",
                ellipsoid(middle, (wide, it["thick"], high), faces),
            )
            within = middle + faces @ Vector((0, -it["thick"] * 0.62, 0))
            half = (wide * it["inner"], it["thick"] * 0.5, high * it["inner"])
            self._add(f"ear{side}Inner", "inner", ellipsoid(within, half, faces), on=f"ear{side}")
            # (Where it comes out of the head, and the top of it.)
            skull = Vector((0, middle.y, self.rounds["skull"].z.mean()))
            up = (middle - skull).normalized()
            self.places[f"ear{side} root"] = np.array(middle - up * min(wide, high) * 0.86)
            self.places[f"ear{side} tip"] = np.array(middle + up * (wide + high) / 2)

    def _scarf(self, it: dict):
        """Round its neck, with the end that hangs before its chest."""
        frame = self.frames[it["frame"]]
        half, deep = it["half"] * frame.scale, it["deep"]
        high, low = frame.spot(0, it["high"])[1], frame.spot(0, it["low"])[1]
        turn = np.arange(64) * 2 * np.pi / 64
        rings = [
            np.stack([k * half * np.sin(turn), -k * deep * np.cos(turn), np.full(64, z)], 1)
            for z, k in ((low, 1.02), ((low + high) / 2, 1.08), (high, 0.92))
        ]
        self._add("scarf", it["color"], (np.concatenate(rings), joined(3, 64, closed=True)))
        outline = frame.line(points_of(it["end"]["outline"]))
        ahead = it["end"]["ahead"]
        self._add(
            "scarfEnd",
            it["color"],
            sheet_of(outline, lambda p, off: (p[0], off - ahead, p[1]), 2.5),
            "scarf",
        )
        tip = outline[outline[:, 1].argmin()]
        self.places["scarfEnd tip"] = np.array([tip[0], -ahead, tip[1]])

    def _wings(self, it: dict):
        """Two flat ones, from beside its back out and `back` degrees behind."""
        outline = self.frames[it["frame"]].line(points_of(it["outline"]))
        root = outline[:, 0].min()
        a = radians(it["back"])
        for side, sign in SIDES.items():

            def place(p, off, sign=sign):
                # (As wide from the front as it is drawn.)
                far = p[0] - root
                return (
                    sign * (p[0] - off * sin(a)),
                    it["behind"] + far * sin(a) / cos(a) + off * cos(a),
                    p[1],
                )

            self._add(f"wing{side}", f"wing{CALLED[side]}", sheet_of(outline, place, it["thick"]))
            tip = outline[outline[:, 0].argmax()]
            self.places[f"wing{side} root"] = np.array(place((root, outline[:, 1].max()), 0))
            self.places[f"wing{side} tip"] = np.array(place(tip, 0))

    def _legs(self, it: dict):
        """Two short stubs, foot and all, as they are drawn."""
        frame = self.frames[it["frame"]]
        aside, hip = frame.spot(it["middle"], 0)[0], frame.spot(*it["hip"])
        half = frame.line(points_of(it["outline"])) - (aside, 0)
        points, faces = Round(half, it["ahead"], it["behind"]).solid()
        for side, sign in SIDES.items():
            self._add(f"leg{side}", CALLED[side].lower(), (points + (sign * aside, 0, 0), faces))
            self.places[f"hip{side}"] = np.array([sign * hip[0], 0, hip[1]])

    def _arms(self, it: dict, pose: str):
        """Two bones each: how far each is turned from straight down, and then
        from its own side toward its front."""
        frame = self.frames[it["frame"]]
        if pose not in it["poses"]:
            raise ValueError(f"arms: no pose {pose!r}; there are {', '.join(it['poses'])}")
        x, z = frame.spot(*it["shoulder"])
        for side, sign in SIDES.items():
            joints = [Vector((sign * x, it["behind"], z))]
            for bone, (up, ahead) in zip(it["bones"], it["poses"][pose].values(), strict=True):
                u, a = radians(up), radians(ahead)
                way = Vector((sign * sin(u) * cos(a), -sin(u) * sin(a), -cos(u)))
                joints.append(joints[-1] + way * bone * frame.scale)
            self._add(f"arm{side}", CALLED[side].lower(), tube(joints, it["half"] * frame.scale))
            self.places[f"shoulder{side}"] = np.array(joints[0])
            self.places[f"paw{side}"] = np.array(joints[2])

    def _tail(self, it: dict, points: float | None):
        """In one upright plane, `points` degrees from the viewer's right toward
        its back, `drawn` in the game's own drawings: there as wide as drawn."""
        frame = self.frames[it["frame"]]
        a = radians(it["drawn"] if points is None else points)
        root = frame.spot(*it["line"][0])

        def spot(place):
            x, z = frame.spot(*place)
            far = (x - root[0]) / cos(radians(it["drawn"]))
            return Vector((root[0] + far * cos(a), it["behind"] + far * sin(a), z))

        line = [spot(place) for place in it["line"]]
        half = np.multiply(it["half"], frame.scale)
        fine = eased(line)
        wide = np.interp(np.linspace(0, len(line) - 1, len(fine)), np.arange(len(line)), half)
        self._add("tail", "tail", tube(fine, wide))
        bead = it["bead"]
        r = bead["half"] * frame.scale
        self._add("bead", "bead", ellipsoid(spot(bead["at"]), (r, r, r), STILL))
        self.places["tail root"] = np.array(line[0])
        self.places["tail third"] = np.array(fine[len(fine) // 3])
        self.places["tail tip"] = np.array(spot(bead["at"]))


def _outline(it: dict, count: int = 96) -> np.ndarray:
    """In the drawing's places: along its `outline`, or round its `ellipse`."""
    if "outline" in it:
        return points_of(it["outline"])
    x, y, wide, high = it["ellipse"]
    turn = np.arange(count) * 2 * np.pi / count
    return np.stack([x + wide * np.cos(turn), y + high * np.sin(turn)], 1)
