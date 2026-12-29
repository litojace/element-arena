"""The flat pictures of a pose: the film's camera, from the side, from above."""

from pathlib import Path

import numpy as np
from mathutils import Vector
from PIL import Image, ImageDraw

import film_view

#: What is on a head: seen from above it would hide all of the rest.
ON_HEADS = {"head", "snout", "flame", "mossCap", "sprout", "magnet", "knot"}


def save(which, parts, path: Path, joints=()):
    picture = Image.fromarray(film_view.painted(which, parts))
    pen = ImageDraw.Draw(picture)
    for line in joints:
        pen.line(line, fill=(0, 110, 60), width=3)
        for x, y in line:
            pen.ellipse((x - 4, y - 4, x + 4, y + 4), fill="white", outline=(0, 110, 60), width=2)
    picture.save(path)


def render(view, figures, parts, out: Path, name: str):
    film_view.open_scene(parts)
    scratch = out / f"{name}.exr"
    size = tuple(n // film_view.SMALLER for n in film_view.FRAME)
    lines = [
        [tuple(v / film_view.SMALLER for v in view.pixel(j)) for j in joints]
        for figure in figures
        for joints in figure.limbs.values()
    ]
    seen = film_view.which_parts(view.camera(), size, scratch)
    save(seen, parts, out / f"{name}.png")
    save(seen, parts, out / f"{name}-joints.png", lines)
    middles = np.array([p.points.mean(0) for figure in figures for p in figure.parts])
    middle, spread = middles.mean(0), np.ptp(middles, axis=0).max()
    wide = max(110 * figures[0].unit, spread + 60 * figures[0].unit)
    from_side = "left" if figures[0].looks == "left" else "right"
    for toward, called in ((from_side, "side"), ("above", "above")):
        if toward == "above":
            film_view.leave_out(ON_HEADS)
        camera = film_view.flat_camera(Vector(middle), wide, toward)
        flat = film_view.which_parts(camera, (540, 540), scratch)
        save(flat, parts, out / f"{name}-{called}.png")
