"""Shadopus with all eight arms round the vent pipe, seen by the film's camera
down the roof, before it is drawn:

    <venv>/bin/python scripts/series/episodes/ep3/pose/arms_round_pipe.py <folder>

Everything stands where roof-map.ts has it, in the puppet's rig units (a
champion is 85 high). Ends with 1 if an arm goes through the pipe or another
arm, or if the camera does not see all eight. See scripts/series/puppet.
"""

import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[2] / "puppet"))

import bpy  # noqa: E402
import film_view  # noqa: E402
import numpy as np  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402
from PIL import Image  # noqa: E402
from shapes import Part, block, drum, ellipsoid, tube  # noqa: E402

TALL = 85
#: The freeze: how many units of the roof the picture is wide at the pipe, what
#: is in its middle, and how high its middle is.
SHOT = {"wide": 3.1, "y": -0.52, "up": 0.62}
#: Where Coilemur stands, on the roof: right of the pipe, nearer to us.
COILEMUR = {"x": 5.75, "y": -0.79}

#: The pipe's cap: so much wider than it, and so deep.
CAP = {"wider": 1.5, "deep": 0.14}

ARM = 3.2
#: The ink lump on the pipe's near side: its middle's height and half sizes.
LUMP = {"up": 57, "half": (13.5, 9, 11.5)}
#: An arm is 26.7 long at rest (puppet/README.md). Only for this gag, twice
#: that is the most.
LONGEST = 2 * 26.7
#: Each side's arms from the top. All start under the lump, on the pipe: at so
#: many degrees round it from its near side, so high, and at the pipe's edge
#: `edge` high. Then an arm lies `round` it, as long as it is, or its tip comes
#: off again at the edge and curls `up` or `down`, in our sight; the inner one is
#: too short to go round: it presses on the front, its tip curled out. One that
#: `bows` stands so far off the pipe at its edge, or we would not see it there.
ARMS = [
    {"from": 27, "high": 63, "edge": 69.5, "ends": "up"},
    {"from": 30, "high": 58, "edge": 60, "ends": "round", "long": 50, "falls": 5, "bows": 8},
    {"from": 27, "high": 50, "edge": 44, "ends": "down"},
    {"from": 14, "high": 47, "ends": "front"},
]
#: Behind the pipe the right arms end lower than the left ones, side by side.
BESIDE = 7.5
#: One step along an arm, and how tight a tip curls: its first bend and its last.
STEP, CURLS = 0.6, (5.6, 4.1)

INK, ARM_COLORS = (0.09, 0.05, 0.17), [(0.30, 0.22, 0.62), (0.42, 0.33, 0.78)]
PINK, IRON, WOOD = (1, 0.5, 0.82), (0.66, 0.65, 0.74), (0.62, 0.42, 0.33)
GLASS, UNIT, GRAY = (0.72, 0.92, 0.95), (0.76, 0.8, 0.86), (0.72, 0.72, 0.8)
FLOOR = (0.55, 0.56, 0.68)


def roof_map() -> dict:
    said = subprocess.run(
        ["npx", "tsx", str(HERE / "map-json.mts")], capture_output=True, text=True, check=True
    )
    return json.loads(said.stdout)


class Roof:
    """The map's places round the pipe: x to our right, y away from us, z up."""

    def __init__(self, places: dict):
        self.map, self.pipe = places, places["VENT_PIPE"]

    def at(self, x: float, y: float, up: float) -> Vector:
        return Vector(((self.pipe["y"] - y) * TALL, (self.pipe["x"] - x) * TALL, up * TALL))

    def block(self, name, color, it) -> Part:
        a = self.at(it["x1"], it["front"], 0)
        b = self.at(it["x0"], it["back"], it["tall"])
        return Part(name, "roof", color, *block(a, b))

    def drum(self, name, color, it, low, high) -> Part:
        at = self.at(it["x"], it["y"], 0)
        return Part(
            name, "roof", color, *drum((at.x, at.y), it["radius"] * TALL, low * TALL, high * TALL)
        )

    def parts(self) -> list[Part]:
        it, pipe, tank = self.map, self.pipe, self.map["TANK"]
        low, high = self.at(12, 4, -0.03), self.at(-8, -4, 0)
        cap = {**pipe, "radius": pipe["radius"] * CAP["wider"]}
        return [
            Part("floor", "roof", FLOOR, *block(low, high)),
            self.block("elevator", GLASS, it["ELEVATOR"]),
            self.block("unit", UNIT, it["AIR_CONDITIONERS"]["house"]),
            self.drum("tank", WOOD, tank, tank["legs"], tank["drum"]),
            self.drum("pipe", IRON, pipe, 0, pipe["tall"] - 0.1),
            self.drum("cap", IRON, cap, pipe["tall"] - CAP["deep"], pipe["tall"]),
        ]

    def coilemur(self) -> list[Part]:
        foot = self.at(COILEMUR["x"], COILEMUR["y"], 0)
        shapes = {
            "body": ((0, 0, 17), (13, 11, 17)),
            "head": ((0, 0, 47), (24, 22, 20)),
            "earL": ((-17, 0, 70), (6, 4, 16)),
            "earR": ((17, 0, 70), (6, 4, 16)),
        }
        return [
            Part(name, "coilemur", GRAY, *ellipsoid(foot + Vector(at), half, Matrix.Identity(3)))
            for name, (at, half) in shapes.items()
        ]

    def camera(self):
        """views.ts, `along`: the same eye, the subject moved by the lens."""
        eye = self.map["ALONG_EYE"]
        data = bpy.data.cameras.new("along")
        at, middle = self.at(eye["x"], eye["y"], eye["up"]), self.at(0, SHOT["y"], SHOT["up"])
        wide, far = SHOT["wide"] * TALL, -at.y
        data.sensor_fit, data.sensor_width, data.clip_end = "HORIZONTAL", 36, 1e5
        data.lens = 36 * far / wide
        data.shift_x, data.shift_y = (middle.x - at.x) / wide, (middle.z - at.z) / wide
        camera = bpy.data.objects.new("along", data)
        camera.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(np.pi / 2, 4, "X")
        bpy.context.scene.collection.objects.link(camera)
        return camera


def smooth(k: float) -> float:
    k = min(1, max(0, k))
    return k * k * (3 - 2 * k)


class OnPipe:
    """Places on the pipe's skin where an arm lies: round it and up."""

    def __init__(self, side: int, radius: float):
        self.side, self.hugs = side, radius + ARM + 0.4

    def at(self, degrees: float, up: float, off: float = 0) -> Vector:
        turn, far = np.radians(degrees), self.hugs + off
        return Vector((self.side * far * np.sin(turn), -far * np.cos(turn), up))

    def degrees(self, long: float) -> float:
        return float(np.degrees(long / self.hugs))


def bow(arm: dict, degrees: float) -> float:
    """How far off the pipe it is there: most at the edge, none where it ends."""
    return arm.get("bows", 0) * smooth(1 - abs(degrees - 95) / 62)


def to_the_edge(pipe: OnPipe, arm: dict) -> list[Vector]:
    """From under the lump to the pipe's edge, in one soft slope."""
    across = np.arange(arm["from"], 92, pipe.degrees(STEP))
    share = (across - arm["from"]) / (90 - arm["from"])
    return [
        pipe.at(turn, arm["high"] + (arm["edge"] - arm["high"]) * smooth(k), bow(arm, turn))
        for turn, k in zip(across, share)
    ]


def on_round(pipe: OnPipe, arm: dict, line: list[Vector]) -> list[Vector]:
    """On from the edge behind the pipe, out of sight, to the arm's end."""
    line, left = list(line), arm["long"] - length(line)
    ends = arm["edge"] - arm["falls"] - (BESIDE if pipe.side > 0 else 0)
    started, turn, far = len(line), 92.0, 0.0
    while far < left:
        turn += pipe.degrees(STEP)
        up = arm["edge"] + (ends - arm["edge"]) * smooth(far / left)
        line.append(pipe.at(turn, up, bow(arm, turn)))
        far += (line[-1] - line[-2]).length
    return line[started:]


def curled(at: Vector, way: Vector, off: Vector, toward: Vector) -> list[Vector]:
    """From there on: off the pipe, then its tip curls `toward`, tighter and
    tighter, in the plane we look at."""
    line, at, way = [], at.copy(), way.normalized()
    for axis, degrees in ((way.cross(off), 78), (off.cross(toward), 235)):
        turned = 0.0
        while turned < degrees:
            tight = CURLS[0] + (CURLS[1] - CURLS[0]) * turned / degrees
            bend = STEP / tight
            way = Matrix.Rotation(bend, 3, axis.normalized()) @ way
            at = at + way * STEP
            turned += np.degrees(bend)
            line.append(at.copy())
    return line


def on_the_front(pipe: OnPipe, arm: dict) -> list[Vector]:
    """Down the pipe's near side, its tip curled out and up again."""
    line, across, up, heading = [], arm["from"], arm["high"], np.radians(-96)
    for far in np.arange(0, 28, STEP):
        line.append(pipe.at(across, up))
        heading += STEP / 5.2 if far > 13 else 0
        across += pipe.degrees(STEP * np.cos(heading))
        up += STEP * np.sin(heading)
    return line


def length(line: list[Vector]) -> float:
    return sum((q - p).length for p, q in zip(line, line[1:]))


def arm_line(side: int, number: int, radius: float) -> list[Vector]:
    arm, pipe = ARMS[number], OnPipe(side, radius)
    if arm["ends"] == "front":
        return on_the_front(pipe, arm)
    line = to_the_edge(pipe, arm)
    if arm["ends"] == "round":
        return line + on_round(pipe, arm, line)
    up = Vector((0, 0, 1 if arm["ends"] == "up" else -1))
    return line + curled(line[-1], line[-1] - line[-2], Vector((side, 0, 0)), up)


def shadopus(radius: float):
    up, half = LUMP["up"], LUMP["half"]
    middle = Vector((0, -radius - half[1] - 0.5, up))
    flat = Matrix.Identity(3)
    parts = [
        Part("lump", "shadopus", INK, *ellipsoid(middle, half, flat)),
        Part("eye", "shadopus", PINK, *ellipsoid(middle + Vector((0, -8, 1)), (9, 4, 6.5), flat)),
        Part("pupil", "shadopus", INK, *ellipsoid(middle + Vector((0, -11, 1)), (3, 2.4, 4), flat)),
    ]
    lines = {}
    for side, name in ((-1, "L"), (1, "R")):
        for number in range(len(ARMS)):
            line = arm_line(side, number, radius)
            lines[f"arm{name}{number + 1}"] = line
            parts.append(
                Part(f"arm{name}{number + 1}", "shadopus", ARM_COLORS[number % 2], *tube(line, ARM))
            )
    return parts, lines


def wrong_with(lines: dict, radius: float, cap: float) -> list[str]:
    """Arms that go through the pipe, its cap that begins `cap` high, or through
    each other past the lump."""
    out = []
    for name, line in lines.items():
        near = min(np.hypot(p.x, p.y) for p in line)
        if near < radius + ARM:
            out.append(f"{name} is {radius + ARM - near:.1f} rig units inside the pipe")
        under = [p.z for p in line if np.hypot(p.x, p.y) < radius * CAP["wider"] + ARM]
        if max(under) + ARM > cap:
            out.append(f"{name} is {max(under) + ARM - cap:.1f} rig units inside the cap")
    names = list(lines)
    for i, a in enumerate(names):
        for b in names[i + 1 :]:
            near = min((p - q).length for p in lines[a][12:] for q in lines[b][12:])
            if near < 2 * ARM:
                out.append(f"{a} and {b} pass through each other, {2 * ARM - near:.1f} deep")
    return out


def main() -> int:
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    roof = Roof(roof_map())
    radius = roof.pipe["radius"] * TALL
    ink, lines = shadopus(radius)
    parts = roof.parts() + roof.coilemur() + ink
    film_view.open_scene(parts)
    scratch = out / "seen.exr"
    seen = film_view.which_parts(roof.camera(), (1080, 1920), scratch)
    film = Image.fromarray(film_view.painted(seen, parts, 3))
    film.save(out / "arms-round-pipe.png")
    # (The same picture as a phone shows it in a list.)
    film.resize((300, 533), Image.LANCZOS).save(out / "arms-round-pipe-300px.png")
    wrong = wrong_with(lines, radius, (roof.pipe["tall"] - CAP["deep"]) * TALL)
    for number, part in enumerate(parts, start=1):
        if part.name in lines:
            pixels = int((seen == number).sum())
            long = length(lines[part.name])
            print(f"{part.name}: {long:.0f} rig units long, {pixels} pixels seen")
            if long > LONGEST:
                wrong.append(f"{part.name} is too long: {long:.0f}, at most {LONGEST:.0f}")
            if pixels < 1500:
                wrong.append(f"{part.name} is hardly seen: {pixels} pixels")
    film_view.leave_out({"cap", "tank", "unit", "elevator", "floor"})
    middle = Vector((0, 0, 55))
    for toward in ("above", "right"):
        camera = film_view.flat_camera(middle, 130, toward)
        flat = film_view.which_parts(camera, (700, 700), scratch)
        Image.fromarray(film_view.painted(flat, parts)).save(out / f"arms-round-pipe-{toward}.png")
    for line in wrong:
        print(f"WRONG {line}")
    return 1 if wrong else 0


if __name__ == "__main__":
    sys.exit(main())
