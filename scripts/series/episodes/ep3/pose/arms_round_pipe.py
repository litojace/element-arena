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
COILEMUR = {"x": 5.1, "y": -0.86}

ARM = 3.2
#: The ink lump on the pipe's near side: its middle's height and half sizes.
LUMP = {"up": 61, "half": (17, 10, 14)}
#: Each side's arms from the top: the height at the lump, at the pipe's edge
#: and behind it, and how far the arm bows out past the pipe.
ARMS = [(70, 79, 78, 7), (64, 65, 59.5, 11), (57, 46, 41.5, 11), (51, 24, 21, 7)]
#: Behind the pipe the right arms end lower than the left ones, side by side.
BESIDE = 11.2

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
        cap = {**pipe, "radius": pipe["radius"] * 1.5}
        return [
            Part("floor", "roof", FLOOR, *block(low, high)),
            self.block("elevator", GLASS, it["ELEVATOR"]),
            self.block("unit", UNIT, it["AIR_CONDITIONERS"]["house"]),
            self.drum("tank", WOOD, tank, tank["legs"], tank["drum"]),
            self.drum("pipe", IRON, pipe, 0, pipe["tall"] - 0.1),
            self.drum("cap", IRON, cap, pipe["tall"] - 0.14, pipe["tall"]),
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


def arm_line(side: int, number: int, radius: float) -> list[Vector]:
    """From the lump, out past the pipe's edge, and round behind it."""
    low, edge, behind, bow = ARMS[number]
    hugs = radius + ARM + 0.4
    line = [Vector((side * 9, -radius - 8, low))]
    for k in np.linspace(0, 1, 22):
        # Degrees round the pipe from its near side; it lies on it behind.
        round_it = np.radians(38 + 150 * k)
        off = hugs + bow * np.sin(np.pi * min(1, k * 1.45)) ** 1.5 + 5 * (1 - min(1, k * 4))
        up = low + (edge - low) * np.sin(min(1, k * 2.2) * np.pi / 2)
        up += (behind - edge - (BESIDE if side > 0 else 0)) * max(0, (k - 0.5) * 2)
        line.append(Vector((side * off * np.sin(round_it), -off * np.cos(round_it), up)))
    return line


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


def wrong_with(lines: dict, radius: float) -> list[str]:
    """Arms that go through the pipe, or through each other past the lump."""
    out = []
    for name, line in lines.items():
        near = min(np.hypot(p.x, p.y) for p in line)
        if near < radius + ARM:
            out.append(f"{name} is {radius + ARM - near:.1f} rig units inside the pipe")
    names = list(lines)
    for i, a in enumerate(names):
        for b in names[i + 1 :]:
            near = min((p - q).length for p in lines[a][5:] for q in lines[b][5:])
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
    wrong = wrong_with(lines, radius)
    for number, part in enumerate(parts, start=1):
        if part.name in lines:
            pixels = int((seen == number).sum())
            long = sum((q - p).length for p, q in zip(lines[part.name], lines[part.name][1:]))
            print(f"{part.name}: {long:.0f} rig units long, {pixels} pixels seen")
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
