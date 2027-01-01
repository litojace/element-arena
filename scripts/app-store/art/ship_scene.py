"""The welcome ship in one picture at the App Store pictures' size: the sky,
the sea of cloud, the small clouds, the ship with her things, her balloon.

  python ship_scene.py <work folder with layout.json> <out.png>

Everything is the front door's own (scripts/welcome-blender), only sharper.
"""
import json
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SHIP = os.path.normpath(os.path.join(HERE, "..", "..", "welcome-blender"))
SHARP = 1.4  # pixels to one of the comic's units, for every layer
THINGS = ["wheel", "binnacle", "galley", "chart-table", "nest", "hammock-back", "hammock", "chest", "bell", "lantern"]
DRAWN = ["sky", "sea", "clouds", "ship", *THINGS, "balloon"]
# Where the comic's row of each layer of the sky lies in the ship's picture:
# its sea of cloud begins just over the rail.
SKY_ROWS = {"sky": (-503, 1.9), "sea": (330, 1.0), "clouds": (-330, 1.25)}


def stage(script, *args):
    """One of the kit's own steps, at our sharpness: its table of scales is
    read by every module, so it is set before they run."""
    code = (
        f"import sys; sys.path.insert(0, {SHIP!r}); sys.argv = [{script!r}, *{list(args)!r}]; import pictures; "
        f"[pictures.SCALE.__setitem__(n, {SHARP}) for n in {DRAWN!r}]; import {script} as s; s.main()"
    )
    subprocess.run([sys.executable, "-c", code], check=True, cwd=SHIP)


def lay(work, out):
    from PIL import Image

    sys.path.insert(0, SHIP)
    from measure import window
    from pictures import balloon_window

    with open(os.path.join(work, "layout.json")) as f:
        layout = json.load(f)
    x0, x1, r0, r1 = window(layout["pictures"]["ship"])
    size = round((x1 - x0) * SHARP), round((r1 - r0) * SHARP)
    picture = Image.new("RGBA", size)

    def put(name, left, top, wide=None):
        im = Image.open(os.path.join(work, "painted", name + ".webp")).convert("RGBA")
        if wide:
            im = im.resize((round(wide * SHARP), round(im.height * wide * SHARP / im.width)), Image.LANCZOS)
        layer = Image.new("RGBA", size)
        layer.paste(im, (round((left - x0) * SHARP), round((top - r0) * SHARP)))
        picture.alpha_composite(layer)

    for name, (row, grow) in SKY_ROWS.items():
        wide = 3600 * grow
        put(name, 1800 - wide / 2, row, wide)
    for name in ("ship", *THINGS):
        left, _, top, _ = window(layout["pictures"][name])
        put(name, left, top)
    left, _, top, _ = balloon_window(layout["balloon"])
    put("balloon", left, r0)
    picture.convert("RGB").save(out)
    print("wrote", out, size)


if __name__ == "__main__":
    work, out = sys.argv[1:]
    only = ["--only", ",".join(DRAWN)]
    stage("render", work, "--sharp", "1", "--samples", "24", *only)
    stage("paint_deck", work, os.path.join(work, "painted"), *only)
    lay(work, out)
