"""What Blender sees of the library's things at each turn of
props-3d/blender-turns.json, for the test that holds the film's drawing to it:

    npx tsx scripts/series/props-3d/write-meshes.mts <things.json> [thing...]
    <venv>/bin/python scripts/series/puppet/rest/library_views.py <things.json>

`props-3d/blender-views/<thing>.json` has rows of letters for each turn, one
every `step` cm, its middle in the middle: `a` its first whole piece, `b` its second, `.`
nothing, `?` near an edge. Pieces that something is cut from are left out, unless
the thing says what it is cut by: then Blender cuts its first piece itself, `a`
is what is left of its outside, `b` the cuts.
"""

import json
import sys
from math import ceil, radians
from pathlib import Path
from string import ascii_letters, digits

import bpy  # noqa: F401 (it brings mathutils)
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parents[1]))
import film_view
from cut_solid import cut
from shapes import Part

VIEWS = Path(__file__).parents[2] / "props-3d" / "blender-views"
#: Pixels from a letter to the next, and how near an edge is near.
FINE, NEAR = 8, 4
#: One for each piece, in their order; the test has the same.
LETTERS = ascii_letters + digits


def seen_from(points: np.ndarray, view: dict) -> np.ndarray:
    """As props-3d/engine/view.ts says it: rolled about its upright, its top
    tipped toward us, then the picture turned clockwise."""
    roll, tip, turn = (radians(view.get(k, 0)) for k in ("roll", "tip", "turn"))
    ways = Matrix.Rotation(turn, 3, "Y") @ Matrix.Rotation(tip, 3, "X")
    ways = ways @ Matrix.Rotation(roll, 3, "Z")
    right, up, near = points.T
    return np.stack([right, -near, up], 1) @ np.array(ways).T


def letters(pieces: list[dict], view: dict, far: int, step: float, scratch: Path) -> list[str]:
    parts = [
        Part(p["name"], "thing", (1, 1, 1), seen_from(np.array(p["points"]), view), p["faces"])
        for p in pieces
    ]
    film_view.open_scene(parts)
    size = round(2 * far * FINE / step)
    camera = film_view.flat_camera(Vector((0, 0, 0)), 2 * far, "front")
    which = film_view.which_parts(camera, (size, size), scratch)
    named = "." + LETTERS
    rows = []
    for y in range(FINE, size, FINE):
        row = ""
        for x in range(FINE, size, FINE):
            round_it = which[y - NEAR : y + NEAR + 1, x - NEAR : x + NEAR + 1]
            row += named[which[y, x]] if (round_it == which[y, x]).all() else "?"
        rows.append(row)
    return rows


def main():
    told = json.loads(Path(sys.argv[1]).read_text())
    VIEWS.mkdir(exist_ok=True)
    for name, thing in told["things"].items():
        pieces, by = thing["pieces"], thing["cutBy"]
        whole = cut(name, pieces[0], by) if by else [p for p in pieces if not p["cut"]]
        if not 0 < len(whole) <= len(LETTERS):
            print(f"{name}: {len(whole)} whole pieces, left out")
            continue
        most = max(np.linalg.norm(np.array(p["points"]), axis=1).max() for p in whole)
        far = ceil(most) + 2
        step = 4 if far > 100 else 1 if far > 12 else 0.25
        found = [
            {
                "view": view,
                "far": far,
                "step": step,
                "rows": letters(whole, view, far, step, VIEWS / "scratch.exr"),
            }
            for view in told["turns"]
        ]
        (VIEWS / f"{name}.json").write_text(json.dumps(found, indent=1) + "\n")
        print(f"{name}: {len(found)} turns")


if __name__ == "__main__":
    main()
