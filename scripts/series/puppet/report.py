"""A pose worked out: where every joint is, what is wrong, what covers what."""

from math import atan2, degrees

from mathutils import Vector

import checks
import film_view
import shoulders
import things
from body import BUILDS, CURLS, Figure

REST = {
    "neck": {"film": [600, 480], "depth": 0},
    "drawn": 2,
    "paws": {s: {"body": [k * 13, 0, -31]} for s, k in (("L", -1), ("R", 1))},
    "feet": {s: {"body": [k * 7.3, 0, -35.4]} for s, k in (("L", -1), ("R", 1))},
}
#: What may be wrong with a pose, and how it is said.
FAULTS = {
    "refused": lambda it: it,
    "through": lambda it: (
        f"{it['parts'][0]} and {it['parts'][1]} pass through each other, {it['deep']} rig units deep"
    ),
    "bared": lambda it: (
        f"{it['joint']} comes out of the torso: {it['deep']} rig units inside it, {it['short']} less than its own"
    ),
    "crosses": lambda it: f"{it['arm']} goes across a face ({it['face']})",
    "apart": lambda it: (
        f"{it['parts'][0]} does not touch {it['parts'][1]}: {it['apart']} rig units apart"
    ),
}


def faults(report: dict) -> list[str]:
    return [said(it) for kind, said in FAULTS.items() for it in report[kind]]


def figure_at_rest(who: str, view) -> dict:
    """How far its own parts are in each other when it only stands."""
    out = {"eighth": {}} if "eighth" in BUILDS[who] else {}
    figure = Figure(view, {}, {**REST, "who": who, **out})
    return checks.own_overlaps([checks.Solid(p) for p in figure.parts], figure.unit)


def bones_on_film(view, joints, side: str, lean: float) -> dict:
    """The limb as the film's own code wants it: its two bones' turns from
    straight down on that body, and how long each looks (1 is all of it)."""
    seen = [Vector((*view.film(j), 0)) for j in joints]
    out = 1 if side.endswith("R") else -1
    turns, long = [], []
    for a, b, p, q in zip(seen, seen[1:], joints, joints[1:]):
        way = b - a
        turns.append(round((degrees(atan2(way.x, way.y)) + lean) * out, 1))
        true = (q - p).length / view.unit_at(p.y)
        long.append(round(way.length / true, 2) if true else 0)
    if len(turns) > 2:
        return {"chain": turns, "looks": long}
    return {"upper": turns[0], "fore": turns[1], "looks": long}


def crossed_faces(order: list[dict], figures) -> list[dict]:
    """Tentacles that the camera sees before anybody's face."""
    tentacles = {
        part.called
        for figure in figures
        if "bones" in figure.build["arm"]
        for part in figure.parts
        if part.name.startswith(("upperArm", "forearm", *CURLS))
    }
    faces = {part.called for figure in figures for part in figure.parts if part.name == "snout"}
    found = []
    for it in order:
        for near, far, share in (
            (it["over"], it["under"], it["share"]),
            (it["under"], it["over"], 1 - it["share"]),
        ):
            if near in tentacles and far in faces and share > 0:
                found.append({"arm": near, "face": far})
    return found


def limb_report(view, solids, eye, figure, name: str, joints) -> dict:
    """`hiddenBy` leaves out the limb's own parts."""
    side = name[-1]
    parts = ("upperArm", "forearm", "claws") if name.startswith("arm") else ("leg", "foot")
    names = {name} if name in CURLS else {p + side for p in parts}
    own = {part.called for part in figure.parts if part.name in names}
    lean = figure.pose.get("body", {}).get("lean", 0)
    return {
        "film": [[round(v, 1) for v in view.film(j)] for j in joints],
        "pixels": [[round(v) for v in view.pixel(j)] for j in joints],
        "depth": [round(j.y, 1) for j in joints],
        "hiddenBy": [checks.hidden_by(solids, eye, j, own) for j in joints],
        "bones": bones_on_film(view, joints, name, lean),
    }


def build_scene(pose: dict):
    """The camera's view, the things that stand, and the figures."""
    view = film_view.FilmView(pose["place"], pose["camera"])
    standing, faces, held = [], {}, []
    for it in pose["things"]:
        if "held" in it:
            held.append(it)
            continue
        parts, sides = things.STANDING[it["is"]](view, it)
        standing += parts
        faces |= sides
    asked = pose.get("figures") or [pose["figure"]]
    if held and len(asked) > 1:
        raise ValueError("things: a bag is held on the body of one figure, and here are more")
    return view, standing, [Figure(view, faces, it, held) for it in asked]


def work_out(pose: dict):
    view, standing, figures = build_scene(pose)
    parts = standing + [part for figure in figures for part in figure.parts]
    several = len(figures) > 1
    for part in parts:
        part.shared = several
    solids = [checks.Solid(p) for p in parts]
    eye = Vector((view.eye[0], -view.focal, view.high))
    unit = figures[0].unit
    at_rest = {figure.who: figure_at_rest(figure.who, view) for figure in figures}
    named = lambda figure, name: f"{figure.who}.{name}" if several else name
    report = {
        "refused": [named(f, line) for f in figures for line in f.refused],
        "through": checks.crossings(solids, unit, at_rest),
        "apart": checks.gaps(solids, unit, pose.get("touches", [])),
        "bared": [
            {**it, "joint": named(figure, it["joint"])}
            for figure in figures
            for it in checks.bared(
                next(s for s in solids if s.part.id == f"{figure.who}.torso"),
                figure.drawn_joints(),
                unit,
            )
        ],
        "notes": [named(f, line) for f in figures for line in f.notes],
        "limbs": {
            named(figure, name): limb_report(view, solids, eye, figure, name, joints)
            for figure in figures
            for name, joints in figure.limbs.items()
        },
        "shoulders": {
            figure.who: shoulders.shoulder_report(view, solids, eye, figure) for figure in figures
        },
        "order": checks.order(solids, view),
    }
    report["crosses"] = crossed_faces(report["order"], figures)
    return view, figures, parts, report
