"""The map's whole ground: renders and paints its twelve tiles, one at a time
(about twenty minutes in all on four cores), and cuts them into one picture.

  python make_ground.py <work folder> <out folder> [<tile> ...]   (g00 to g32: make only these again)
"""
import subprocess
import sys

COLUMNS, ROWS = 4, 3
LEFT, TOP = -300, -300          # the picture reaches 300 px past the map
STEP, SIZE = (813, 751), (861, 798)   # the tiles overlap by 48 px, to melt together
TILES = {f"g{c}{r}": (LEFT + STEP[0] * c, TOP + STEP[1] * r) for c in range(COLUMNS) for r in range(ROWS)}


def run(*command):
    subprocess.run([sys.executable, *command], check=True)


def main(work, out, *only):
    for name in only or TILES:
        x, y = TILES[name]
        run("render_plaza.py", work, "ground", f"--window={x},{x + SIZE[0]},{y},{y + SIZE[1]}", "--samples", "12", "--name", name)
        run("paint_plaza.py", work, name)
    run("cut.py", work, out, "ground", *TILES)


if __name__ == "__main__":
    main(*sys.argv[1:])
