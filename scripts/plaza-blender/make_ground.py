"""The map's whole ground: renders and paints its twelve tiles, one at a time
(about twelve minutes in all on four cores), then what stands in the picture
(the bridges, the trees past the map's edge) where the work folder hasn't got
it yet (six more), and cuts it all into one picture.

  python make_ground.py <work folder> <out folder> [<tile> ...]   (g00 to g32: make only these again)
"""
import json
import os
import subprocess
import sys

from render_plaza import file_name

COLUMNS, ROWS = 4, 3
LEFT, TOP = -300, -300          # the picture reaches 300 px past the map
STEP, SIZE = (813, 751), (861, 798)   # the tiles overlap by 48 px, to melt together
TILES = {f"g{c}{r}": (LEFT + STEP[0] * c, TOP + STEP[1] * r) for c in range(COLUMNS) for r in range(ROWS)}


def run(*command):
    subprocess.run([sys.executable, *command], check=True)


def standing(work):
    """The sprites ground_cut.py lays into the picture."""
    with open(os.path.join(work, "layout.json")) as f:
        around = json.load(f)["around"]
    return sorted({"footbridge"} | {key for p in around for key, _up, _k in p["pictures"]})


def main(work, out, *only):
    for name in only or TILES:
        x, y = TILES[name]
        run("render_plaza.py", work, "ground", f"--window={x},{x + SIZE[0]},{y},{y + SIZE[1]}", "--samples", "12", "--name", name)
        run("paint_plaza.py", work, name)
    for key in standing(work):
        if not os.path.exists(os.path.join(work, file_name(key) + ".png")):
            run("render_plaza.py", work, key, "--scale", "4", "--samples", "24")
            run("paint_plaza.py", work, file_name(key))
    run("cut.py", work, out, "ground", *TILES)


if __name__ == "__main__":
    main(*sys.argv[1:])
