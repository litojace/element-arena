"""Where an arm grows out of its torso, and which part of that torso's outline
it covers for the camera."""

import numpy as np
from mathutils import Vector

import checks

#: Steps along an upper arm when its armpit is looked for.
STEPS = 200
#: Spots between two corners of a torso's outline.
FINE = 8


def armpit(torso: checks.Solid, shoulder: Vector, elbow: Vector, half: float) -> Vector:
    """Where the side of an arm that is toward the torso's middle comes out of it.
    If it lies in the torso as far as the elbow, that is the elbow's side."""
    along = elbow - shoulder
    way = along.normalized()
    middle = Vector(np.mean(torso.part.points, axis=0).tolist())
    inward = middle - shoulder
    inward -= way * inward.dot(way)
    # (It may point straight at that middle; then any side will do.)
    inward = inward.normalized() if inward.length > 1e-6 else way.orthogonal()
    side = shoulder + inward * half
    for step in range(STEPS + 1):
        spot = side + along * (step / STEPS)
        if not torso.holds(spot):
            break
    return spot


def outline(view, torso: checks.Solid) -> list[Vector]:
    """The spots of a round part that are its edge in the picture, from its top
    round by the picture's right."""
    seen = np.array([view.pixel(p) for p in torso.points])
    order = _hull(seen)
    top = min(range(len(order)), key=lambda i: seen[order[i]][1])
    corners = [torso.points[i] for i in order[top:] + order[:top]]
    return [
        a.lerp(b, step / FINE)
        for a, b in zip(corners, corners[1:] + corners[:1])
        for step in range(FINE)
    ]


def _hull(spots: np.ndarray) -> list[int]:
    """Numbers of the spots round all the others, clockwise in a picture."""
    by_x = sorted(range(len(spots)), key=lambda i: tuple(spots[i]))

    def half(numbers):
        kept = []
        for i in numbers:
            while len(kept) > 1 and _turn(*(spots[k] for k in (*kept[-2:], i))) <= 0:
                kept.pop()
            kept.append(i)
        return kept[:-1]

    return half(by_x) + half(by_x[::-1])


def _turn(a, b, c) -> float:
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])


def covered(view, solids: list[checks.Solid], eye: Vector, torso: checks.Solid) -> list[dict]:
    """The torso's outline in stretches, from its top round by the picture's
    right: what is before each (`by`, None where it is seen), from and to where."""
    runs = []
    for spot in outline(view, torso):
        before = checks.hidden_by(solids, eye, spot, {torso.part.called})
        by = before[0] if before else None
        pixel = [round(v) for v in view.pixel(spot)]
        if not runs or runs[-1]["by"] != by:
            if runs:
                runs[-1]["to"] = pixel
            runs.append({"by": by, "from": pixel})
        runs[-1]["to"] = pixel
    return runs


def shoulder_report(view, solids: list[checks.Solid], eye: Vector, figure) -> dict:
    """Both armpits, and the torso's outline with what covers it."""
    torso = next(s for s in solids if s.part.id == f"{figure.who}.torso")
    half = figure.build["arm"]["half"] * figure.unit
    pits = {}
    for name, joints in figure.limbs.items():
        if name.startswith("arm"):
            pit = armpit(torso, *joints[:2], half)
            pits[name] = {
                "film": [round(v, 1) for v in view.film(pit)],
                "pixel": [round(v) for v in view.pixel(pit)],
            }
    return {"armpits": pits, "outline": covered(view, solids, eye, torso)}
