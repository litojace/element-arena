"""What drifts in an App Store picture's air: embers, snow, petals, stars.

Each thing has a depth: what is near is larger, softer and fewer, as through a
camera that looks at the champions.
"""
import math
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter

FINE = 4  # a shape is drawn this much larger, then made small


def _shape(points, r, color, turn):
    side = round(r * 2.4 * FINE)
    im = Image.new("RGBA", (side, side), (*color, 0))
    c, s = math.cos(turn), math.sin(turn)
    ImageDraw.Draw(im).polygon([(side / 2 + (x * c - y * s) * r * FINE, side / 2 + (x * s + y * c) * r * FINE) for x, y in points], fill=(*color, 255))
    # Its edge fades in its own color, not in the black of what is clear.
    small = Image.new("RGBA", (max(2, side // FINE),) * 2, color)
    small.putalpha(im.getchannel("A").resize(small.size, Image.LANCZOS))
    return small


def _round_trip(path):
    """A closed outline through the points of `path` (an angle to a radius)."""
    return [(path(a) * math.cos(a), path(a) * math.sin(a)) for a in (k * math.tau / 48 for k in range(48))]


def _leaf_points(slim):
    side = [(math.cos(a), slim * math.sin(a) * (1 - .35 * math.cos(a))) for a in (k * math.tau / 40 for k in range(40))]
    return side


SHAPES = {
    "dot": lambda r, color, turn: _shape(_round_trip(lambda a: 1), r, color, turn),
    "petal": lambda r, color, turn: _shape(_leaf_points(.55), r, color, turn),
    "leaf": lambda r, color, turn: _shape(_leaf_points(.38), r, color, turn),
    "star": lambda r, color, turn: _shape(_round_trip(lambda a: .18 + .82 * abs(math.cos(2 * a)) ** 7), r, color, 0),
    "paper": lambda r, color, turn: _shape([(-.8, -.4), (.8, -.55), (.7, .45), (-.9, .5)], r, color, turn),
}

# Each air: (shape, colors, how many, size as a share of the picture's height,
# the part of the picture it fills (x0, y0, x1, y1), whether it shines).
AIRS = {
    "none": [],
    "embers": [("dot", ["#ffb04a", "#ff7a2e", "#ffe08a"], 70, .0035, (0, .05, 1, .95), True), ("paper", ["#ffcf4d", "#5b7fd6", "#fff1d0", "#e8604c"], 46, .010, (0, .02, 1, .62), False)],
    "fire-and-ice": [("dot", ["#ff9a3c", "#ff6426", "#ffd76e"], 70, .0045, (0, .1, .46, .95), True), ("star", ["#e8fbff", "#9fe2ff"], 26, .012, (.54, .08, 1, .9), True), ("dot", ["#ffffff", "#cfeeff"], 46, .004, (.54, .05, 1, .95), True)],
    "petals": [("petal", ["#ffb7cf", "#ff94b8", "#ffd9e4"], 46, .0125, (0, .02, 1, .96), False)],
    "gold-dust": [("dot", ["#fff0b8", "#ffd76e"], 60, .003, (0, .05, 1, .9), True), ("star", ["#fff6d8"], 12, .012, (.02, .05, .98, .7), True)],
    "pollen": [("dot", ["#fffbe0", "#fff0a8"], 50, .003, (0, .1, 1, .95), True), ("leaf", ["#9cc25a", "#d9b04a", "#c9783c"], 20, .011, (0, .05, 1, .9), False)],
    "confetti": [("paper", ["#ffcf4d", "#ff7fa8", "#7fd6c0", "#9a8cff", "#fff1d0"], 80, .010, (0, .02, 1, .8), False)],
    "bubbles": [("dot", ["#ffffff", "#d6f6ff"], 40, .004, (0, .05, 1, .9), True)],
}


def _rgb(hexed):
    return tuple(int(hexed[i:i + 2], 16) for i in (1, 3, 5))


def drift(picture, name, seed, clear):
    """Lays an air over the picture. Nothing large drifts over `clear` boxes
    (the headline, the screen, faces), in px."""
    if name not in AIRS:
        raise ValueError(f'no air "{name}": it has {", ".join(AIRS)}')
    w, h = picture.size
    r = random.Random(seed)
    shine = Image.new("RGB", (w, h))
    for kind, colors, many, size, (x0, y0, x1, y1), glows in AIRS[name]:
        for _ in range(many):
            near = r.random() ** 3
            x, y = r.uniform(x0, x1) * w, r.uniform(y0, y1) * h
            at = size * h * (.6 + 1.9 * near)
            if any(a - 2 * at < x < c + 2 * at and b - 2 * at < y < d + 2 * at for a, b, c, d in clear):
                continue
            thing = SHAPES[kind](at, _rgb(r.choice(colors)), r.uniform(0, math.tau))
            if near > .4:
                thing = thing.filter(ImageFilter.GaussianBlur(at * .22 * near))
            corner = round(x - thing.width / 2), round(y - thing.height / 2)
            picture.paste(thing, corner, thing)
            if glows:
                shine.paste(thing.convert("RGB"), corner, thing)
    glow = ImageChops.add(shine.filter(ImageFilter.GaussianBlur(h * .004)), shine.filter(ImageFilter.GaussianBlur(h * .014)))
    return ImageChops.screen(picture, glow)
