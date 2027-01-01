"""Turns painted parts into the pictures the game loads, in the boxes and
under the names it knows (apps/client/src/plaza/painted/manifest.json).

  python cut.py <work folder> <out folder> sprites <key> [<key> ...]
  python cut.py <work folder> <out folder> ground <tile> [<tile> ...]

A sprite keeps its key, box and anchor; its picture is only the part of the
box that is drawn on (`ink`). The manifest in the out folder gets its entry.
The ground is put together in ground_cut.py.
"""
import json
import os
import sys

import plazakit  # noqa: F401
import cutting
import ground_cut
import numpy as np
from cutting import PER_PX, SHADE, oval_shade, picture
from render_plaza import file_name

QUALITY = dict(quality=86, method=6)


def sprite(layout, work, out, key):
    """Cuts one sprite's picture; returns where in its box it lies."""
    s = layout["sprites"][key]
    a = cutting.sprite(layout, work, key)
    if key.startswith("fountain-basin"):
        # The basin carries its own shade: nothing else draws it.
        rx, ry, wall = (int(v) for v in key.split(":")[1:])
        shade = SHADE * oval_shade(a.shape[:2], PER_PX, s["ax"], s["ay"] + wall + 3, rx + 9, ry + 6, 6)
        cover = a[..., 3] + shade * (1 - a[..., 3])
        a[..., :3] *= (a[..., 3] / np.maximum(cover, 1e-3))[..., None]
        a[..., 3] = cover
    # A crown hides its trunk's top; any other side cut off is a fault.
    top = 0 if key.startswith("trunk") else a[0, :, 3].max()
    edge = max(top, a[-1, :, 3].max(), a[:, 0, 3].max(), a[:, -1, 3].max())
    name = s.get("file", f"plaza-{file_name(key)}.webp")
    image, ink = cutting.trimmed(picture(a), s)
    image.save(os.path.join(out, name), **QUALITY, exact=False)
    print(f"{key}: {name} {image.width}x{image.height} of {a.shape[1]}x{a.shape[0]} {os.path.getsize(os.path.join(out, name)) / 1024:.0f} KB" + (f"  CUT AT ITS BOX ({edge:.2f})" if edge > 0.1 else ""))
    return ink


def listed(layout, out, inks=None, ground=False):
    """Writes the manifest beside the pictures: these sprites' boxes and the
    part of each that its picture is, or which map the ground is a picture of."""
    path = os.path.join(out, "manifest.json")
    with open(path) as f:
        manifest = json.load(f)
    for key, ink in (inks or {}).items():
        box = layout["sprites"][key]
        entry = manifest["sprites"].setdefault(key, {"file": f"plaza-{file_name(key)}.webp"})
        entry.update({side: box[side] for side in ("w", "h", "ax", "ay")}, ink=ink)
    for key in layout["onlyInTheGround"]:
        manifest["sprites"].pop(key, None)
    if ground:
        manifest["ground"]["places"] = layout["placesMark"]
    # A sprite a line, as the file is kept.
    line = lambda entry: json.dumps(entry, separators=(",", ":"), ensure_ascii=False)
    rows = lambda part: "{\n" + ",\n".join(f"    {line(key)}: {line(entry)}" for key, entry in sorted(part.items())) + "\n  }"
    with open(path, "w") as f:
        f.write("{\n" + ",\n".join(f"  {line(name)}: {rows(part) if name == "sprites" else line(part)}" for name, part in manifest.items()) + "\n}\n")


def main(work, out, what, *names):
    with open(os.path.join(work, "layout.json")) as f:
        layout = json.load(f)
    if what == "ground":
        ground_cut.ground(layout, work, out, names)
        listed(layout, out, ground=True)
        return
    listed(layout, out, {key: sprite(layout, work, out, key) for key in names})


if __name__ == "__main__":
    main(*sys.argv[1:])
