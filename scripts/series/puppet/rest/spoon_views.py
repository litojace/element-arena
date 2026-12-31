"""What Blender sees of the spoon at each turn of spoon-3d/turns.json, for the
test that holds the film's drawing to it:

    <venv>/bin/python scripts/series/puppet/rest/spoon_views.py

`spoon-3d/blender-views.json` has rows of letters for each, one a cm, its grip in
the middle: `b` its outside, `h` its hollow, `.` neither, `?` near an edge.
"""

import json
import sys
from math import radians
from pathlib import Path

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parents[1]))
import film_view
from shapes import Part
from spoon_form import form
from spoon_solid import solid

SPOON_3D = Path(__file__).parents[2] / "spoon-3d"
#: Cm from its grip to each side, pixels in a cm, and how near an edge is near.
FAR, FINE, NEAR = 44, 10, 6


def turned(part: Part, view: dict) -> Part:
    """As props/spoon-view.ts says it: rolled about its handle, its bowl tipped
    toward us, then the picture turned clockwise."""
    roll, tip, turn = (radians(view.get(k, 0)) for k in ("roll", "tip", "turn"))
    ways = Matrix.Rotation(turn, 3, "Y") @ Matrix.Rotation(tip, 3, "X")
    ways = ways @ Matrix.Rotation(roll, 3, "Z")
    along, across, up = part.points.T
    upright = np.stack([across, -up, along], 1)
    return Part(part.name, part.whose, part.color, upright @ np.array(ways).T, part.faces)


def cropped(rows: list[str]) -> dict:
    """Without the empty edges: where its first letter is, right and down."""
    seen = np.array([[at != "." for at in row] for row in rows])
    (top, *_, low), (left, *_, right) = (np.nonzero(seen.any(way))[0] for way in (1, 0))
    kept = [row[left - 1 : right + 2] for row in rows[top - 1 : low + 2]]
    return {"from": [int(left) - FAR, int(top) - FAR], "rows": kept}


def letters(view: dict, scratch: Path) -> list[str]:
    parts = [turned(part, view) for part in solid(form())]
    film_view.open_scene(parts)
    size = 2 * FAR * FINE
    camera = film_view.flat_camera(Vector((0, 0, 0)), 2 * FAR, "front")
    which = film_view.which_parts(camera, (size, size), scratch)
    rows = []
    for y in range(FINE, size, FINE):
        row = ""
        for x in range(FINE, size, FINE):
            round_it = which[y - NEAR : y + NEAR + 1, x - NEAR : x + NEAR + 1]
            row += ".bh"[which[y, x]] if (round_it == which[y, x]).all() else "?"
        rows.append(row)
    return rows


def main():
    turns = json.loads((SPOON_3D / "turns.json").read_text())
    found = [
        {"label": it["label"], "view": it["view"], **cropped(rows)}
        for it in turns
        if "holds" not in it
        for rows in [letters(it["view"], SPOON_3D / "scratch.exr")]
    ]
    (SPOON_3D / "blender-views.json").write_text(json.dumps(found, indent=1) + "\n")
    print(f"{len(found)} turns")


if __name__ == "__main__":
    main()
