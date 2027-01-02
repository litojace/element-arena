"""Pyranda up the last steps and over the sill of the stairs' door, seen by the
film's own camera, before it is drawn (shot 3b):

    <venv>/bin/python scripts/series/episodes/ep3/pose/over_the_sill.py <folder> [other keys]

The keys are in over-the-sill-keys.json, in the puppet's rig units (a champion
is 85 high): to our right of the doorway's middle, behind the door's line, and up
from the sill. For each: `<key>.png` as the film sees it, `<key>-side.png` from
the right with the stairs cut open, and its numbers in `keys.json`. Ends with 1 if
a limb can't reach or anything goes through the stairs or through its own body.
See scripts/series/puppet.
"""

import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path[:0] = [str(HERE), str(HERE.parents[2] / "puppet")]

import bpy  # noqa: E402
import checks  # noqa: E402
import film_view  # noqa: E402
import numpy as np  # noqa: E402
from arms_round_pipe import TALL, roof_map  # noqa: E402
from body import BUILDS, Figure  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402
from PIL import Image  # noqa: E402
from shapes import Part, block, ellipsoid, tube  # noqa: E402

#: shots/up-the-last-steps.ts: what its lens looks at, how wide it is there, and
#: where the eye's height is in the picture.
SHOT = {"at": -4.72, "wide": 1.95, "horizon": 620}
#: Real stairs, in heights: the landing, and a tread's depth and rise. (The
#: painted ones, roof/stairs-down.ts, are flatter: only shot 5 sees them.)
LANDING, TREAD, STEPS = 0.087, {"deep": 0.27, "down": 0.2}, 6
FLOOR, STEP, WALL = (0.5, 0.48, 0.6), (0.42, 0.38, 0.5), (0.55, 0.3, 0.32)
HAT, BEAK, COAT, BAG = (0.95, 0.72, 0.2), (0.93, 0.5, 0.2), (0.8, 0.14, 0.18), (0.72, 0.5, 0.42)
#: The coat over the torso and the sleeves over the arms, thicker by so much.
COAT_OVER, SLEEVE = 1.06, {"half": 4, "ends": 0.72}


class AtTheSill:
    """What a Figure asks of a view: rig units from the sill's middle."""

    true = 1.0

    @staticmethod
    def room(spot) -> Vector:
        return Vector(spot)

    def spot(self, it: dict) -> Vector:
        return self.room(it["room"])


def stairs(places: dict) -> list[Part]:
    door = places["STAIRS_DOOR"]
    half = (door["x1"] - door["x0"]) / 2 * TALL
    parts = [
        Part("roof", "stairs", FLOOR, *block((-200, -300, -6), (200, 0, 0))),
        Part("landing", "stairs", STEP, *block((-half, 0, -6), (half, LANDING * TALL, 0))),
    ]
    for n in range(1, STEPS + 1):
        near = (LANDING + (n - 1) * TREAD["deep"]) * TALL
        top = -n * TREAD["down"] * TALL
        far = near + TREAD["deep"] * TALL
        parts.append(Part(f"step{n}", "stairs", STEP, *block((-half, near, top - 6), (half, far, top))))
    for name, side in (("wallL", -1), ("wallR", 1)):
        a, b = sorted((side * half, side * (half + 60)))
        parts.append(Part(name, "stairs", WALL, *block((a, 0, 0), (b, 4, 2 * TALL))))
    return parts


def film_camera(places: dict):
    """roof/views.ts, `facing`."""
    eye, front = places["FACING_EYE"], places["STAIRS"]["front"]
    door = places["STAIRS_DOOR"]
    middle = (door["x0"] + door["x1"]) / 2
    far, (wide, high) = eye["y"] - front, film_view.FRAME
    data = bpy.data.cameras.new("film")
    data.sensor_fit, data.sensor_width, data.clip_end = "HORIZONTAL", 36, 1e5
    data.lens = 36 * far / SHOT["wide"]
    data.shift_y = (SHOT["horizon"] - high / 2) / wide
    at = Vector(((SHOT["at"] - middle) * TALL, -far * TALL, eye["up"] * TALL))
    return film_view._placed(data, at, Vector((0, 1, 0)), Vector((0, 0, 1)))


def under(step: int, hip: Vector) -> dict:
    """A sole under its hip, on that step; 0 is the landing and the roof."""
    y = hip.y
    if step:
        near = (LANDING + (step - 1) * TREAD["deep"]) * TALL
        y = min(near + TREAD["deep"] * TALL - 5, max(near + 5, y))
    return {"sole": [hip.x, y, -step * TREAD["down"] * TALL]}


def hanging(hip: Vector, back: Vector) -> dict:
    """A leg that nothing bears: down and a little back."""
    return {"room": hip + (Vector((0, 0, -1)) + back * 0.5).normalized() * 7.4, "hangs": True}


def dragged(hip: Vector, back: Vector, on: float) -> dict:
    """A leg that lies behind its body, along the floor."""
    far = Vector((back.x, back.y, 0)).normalized() * 7
    return {"room": Vector((hip.x, hip.y, max(on + 4, hip.z - 4))) + far, "hangs": True}


def laid(shoulder: Vector, it: dict, long: float, half: float) -> Vector:
    """A mitt flat on a floor that is `on` high, `toward` so many degrees (0 is to
    us, 90 to our right), as far as its arm goes."""
    turn, falls = np.radians(it["toward"]), shoulder.z - it["on"] - half
    far = np.sqrt(max(0, (0.97 * long) ** 2 - falls**2))
    return Vector((shoulder.x + far * np.sin(turn), shoulder.y - far * np.cos(turn), it["on"] + half))


def floor_at(y: float) -> float:
    """How high what bears a thing is there: roof and landing, or a tread."""
    near = y - LANDING * TALL
    return 0 if near <= 0 else -(1 + int(near // (TREAD["deep"] * TALL))) * TREAD["down"] * TALL


def limp_tail(figure: Figure) -> Part:
    """By its own weight: out behind the body, down, and along what is there."""
    it, piece, bones = figure.build["tail"], 4.6, 11
    away = figure.turned @ Vector((0, 0.35, -1))
    way, at = Vector((away.x, away.y, 0)).normalized(), figure.at(it["root"])
    line = [at]
    for n in range(bones):
        falls = piece * min(1, 0.25 + 0.3 * n)
        low = floor_at(at.y) + it["half"]
        down = min(falls, max(0, at.z - low))
        at = at + way * np.sqrt(max(0, piece**2 - down**2)) - Vector((0, 0, down))
        line.append(at)
    return Part("tail", "pyranda", figure.build["colors"]["tail"], *tube(line, it["half"]), soft=True)


def figure_of(key: dict) -> Figure:
    """Its limbs want its shoulders and hips, so it is posed twice."""
    view, build, sides = AtTheSill(), BUILDS["pyranda"], {"L": -1, "R": 1}
    stretch, head = key.get("stretch", 1), dict(key.get("head", {}))
    lifted = head.pop("lifted", 0)
    bare = {"who": "pyranda", "hips": key["hips"], "body": key["body"], "head": head}
    limp = {
        "paws": {s: {"body": [k * 13, 0, -31]} for s, k in sides.items()},
        "feet": {s: {"body": [k * 7.3, 0, -35.4]} for s, k in sides.items()},
    }
    first = Figure(view, {}, {**bare, **limp})
    joint = lambda name, k: first.at((k * build[name][0], *build[name][1:]))  # noqa: E731
    arm, back = build["arm"], first.turned @ Vector((0, 1, 0))
    paws = {}
    for side, it in key["paws"].items():
        long = (arm["upper"] + arm["fore"]) * stretch
        # (A spot, or one with the way its elbow goes, as its body is turned.)
        at = it["room"] if "room" in it else it
        if "toward" in it:
            at = laid(joint("shoulder", sides[side]), it, long, arm["half"])
        paws[side] = {**{k: it[k] for k in ("elbow",) if k in it}, "room": at}
    feet = {}
    for (side, k), step in zip(sides.items(), key["steps"]):
        hip = joint("hip", k)
        if step == "hangs":
            feet[side] = hanging(hip, back)
        elif step == "drags":
            feet[side] = dragged(hip, first.turned @ Vector((0, 0, -1)), 0)
        else:
            feet[side] = under(step, hip)
    # (A neck is soft: the head comes off its joint a little, up or ahead.)
    ahead = first.turned @ Vector((0, 0, 1)) * key.get("headAhead", 0)
    off = Vector((0, 0, lifted)) + ahead
    up = {"at": {"room": first.neck + off}} if off.length else {}
    squash = {} if stretch == 1 else {"armL": stretch, "armR": stretch}
    return Figure(
        view, {}, {**bare, "head": {**head, **up}, "paws": paws, "feet": feet, "squash": squash}
    )


def clothes(figure: Figure, key: dict) -> list[Part]:
    """What it wears, as shells: pose first, cloth after."""
    torso = figure.build["torso"]
    half = [COAT_OVER * it for it in torso["half"]]
    made = [("coat", COAT, ellipsoid(figure.at(torso["at"]), half, figure.turned))]
    hem = [figure.at((13.6 * np.sin(k), 12.4 * np.cos(k), -31)) for k in np.linspace(0, 2 * np.pi, 25)]
    made.append(("hem", COAT, tube(hem, 1.6)))
    collar = [figure.at((9 * np.sin(k), 8.5 * np.cos(k), -14.5)) for k in np.linspace(0, 2 * np.pi, 25)]
    made.append(("collar", COAT, tube(collar, 1.8)))
    for side in "LR":
        a, b, c = figure.limbs[f"arm{side}"]
        made.append((f"sleeve{side}", COAT, tube([a, b, b + (c - b) * SLEEVE["ends"]], SLEEVE["half"])))
    made.append(("hat", HAT, ellipsoid(figure.on_head((0, 1, 17)), (21, 21, 13), figure.head_turned)))
    made.append(("beak", BEAK, ellipsoid(figure.on_head((0, -23, 13)), (11, 9, 2.6), figure.head_turned)))
    if "bag" in key:
        flat = Matrix.Identity(3)
        made.append(("bag", BAG, ellipsoid(Vector(key["bag"]), (10, 8, 12), flat)))
        made.append(("strap", BEAK, tube([Vector(key["bag"]) + Vector((6, -5, 3)), figure.at((9, 8, -27))], 0.9)))
    return [Part(name, "pyranda", color, *mesh, soft=True) for name, color, mesh in made]


def seen_at(camera, at: Vector) -> list[int]:
    """In the film's picture, in pixels."""
    wide, high = film_view.FRAME
    data, own = camera.data, camera.matrix_world.inverted() @ at
    near = data.lens / 36 * wide / -own.z
    return [
        round(wide / 2 + own.x * near - data.shift_x * wide),
        round(high / 2 - own.y * near + data.shift_y * wide),
    ]


def numbers(figure: Figure, camera, seen: np.ndarray, parts: list[Part]) -> dict:
    """What the drawing needs: its joints, its size there, and what is in sight."""
    far = figure.neck.y - camera.location.y
    joints = {name: [seen_at(camera, p) for p in line] for name, line in figure.limbs.items()}
    pixels = {
        part.name: int((seen == number).sum())
        for number, part in enumerate(parts, start=1)
        if part.whose == "pyranda"
    }
    return {
        "neck": seen_at(camera, figure.neck),
        "sizeAgainstTheSill": round(-camera.location.y / far, 3),
        "joints": joints,
        "hidden": sorted(name for name, count in pixels.items() if count < 40),
        "seen": {name: count for name, count in pixels.items() if count >= 40},
    }


def main() -> int:
    out = Path(sys.argv[1])
    keys = Path(sys.argv[2]) if len(sys.argv) > 2 else HERE / "over-the-sill-keys.json"
    out.mkdir(parents=True, exist_ok=True)
    places, scratch = roof_map(), out / "seen.exr"
    stands = Figure(AtTheSill(), {}, STANDS)
    steps, all_numbers, wrong = stairs(places), {}, 0
    for key in json.loads(keys.read_text()):
        figure = figure_of(key)
        figure.parts = [limp_tail(figure) if it.name == "tail" else it for it in figure.parts]
        parts = steps + figure.parts + clothes(figure, key)
        film_view.open_scene(parts)
        camera = film_camera(places)
        bpy.context.view_layer.update()
        seen = film_view.which_parts(camera, film_view.FRAME, scratch)
        Image.fromarray(film_view.painted(seen, parts, 3)).save(out / f"{key['name']}.png")
        film_view.leave_out({"wallL", "wallR"})
        side = film_view.flat_camera(Vector((0, 30, -10)), 220, "right")
        flat = film_view.which_parts(side, (700, 700), scratch)
        Image.fromarray(film_view.painted(flat, parts)).save(out / f"{key['name']}-side.png")
        solids = [checks.Solid(part) for part in steps + figure.parts]
        for solid in solids[: len(steps)]:
            solid.part.whose = "stairs"
        at_rest = {
            "pyranda": checks.own_overlaps([checks.Solid(p) for p in stands.parts], 1),
            "stairs": {},
        }
        faults = list(figure.refused) + [
            f"{a} is {it['deep']} deep in {b}"
            for it in checks.crossings(solids, 1, at_rest)
            for a, b in [it["parts"]]
            if not (a.startswith("stairs") and b.startswith("stairs"))
        ]
        wrong += bool(faults)
        print(f"{'REFUSED' if faults else 'ok     '} {key['name']}: {key['says']}")
        for line in faults:
            print(f"  {line}")
        all_numbers[key["name"]] = {"says": key["says"], **numbers(figure, camera, seen, parts)}
    (out / "keys.json").write_text(json.dumps(all_numbers, indent=1))
    return 1 if wrong else 0


#: How it is when it only stands, to know how deep its own parts are in each other.
STANDS = {
    "who": "pyranda",
    "hips": [0, -100, 7.4],
    "body": {},
    "head": {},
    "paws": {s: {"room": [k * 13, -100, 6]} for s, k in (("L", -1), ("R", 1))},
    "feet": {s: {"sole": [k * 7.3, -100, 0]} for s, k in (("L", -1), ("R", 1))},
    "squash": {},
}

if __name__ == "__main__":
    sys.exit(main())
