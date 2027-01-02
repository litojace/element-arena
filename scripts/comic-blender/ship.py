"""Saves a painted place's layers as the comic's own pictures: their names,
sizes and close-up copies, as the place's pictures.py lists them, and notes
what they were made from (made_from.py).

  python ship.py <work folder> <place> [<out folder>] [--camera panel]

Without an out folder they go into the game.
"""
import argparse
import importlib
import json
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

import made_from
import traced

SOFT_SIZE = (1440, 360)
# How finely the see-through part is kept: at 60 a lamp's glow on the sky goes
# in rings. A lamp's light on stone and wood hides its steps, and weighs most.
CLEAR, LIT_CLEAR = 90, 60


def soften(im, units, box=None):
    """Blurred with its see-through part, so that no dark rim comes in; `box`:
    the part of the frame it is cut to, if not the whole."""
    size = tuple(round(side * SOFT_SIZE[0] / 3600) for side in box[2:]) if box else SOFT_SIZE
    small = im.convert("RGBa").resize(size, Image.LANCZOS)
    return small.filter(ImageFilter.GaussianBlur(units * SOFT_SIZE[0] / 3600)).convert("RGBA")


def stacked(paths, size=None):
    """One picture of several layers, the farthest first; without a size, as
    large as they were painted."""
    out = Image.open(paths[0]).convert("RGBA")
    size = size or out.size
    if len(paths) > 1:
        out = out.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA")
        for path in paths[1:]:
            out.alpha_composite(Image.open(path).convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA"))
    return out


def rounded(im, inner, outer):
    """A picture that thins out to nothing round its middle, from `inner` to
    `outer` of half its width."""
    w, h = im.size
    y, x = np.mgrid[0:h, 0:w]
    far = np.hypot(x - (w - 1) / 2, y - (h - 1) / 2) / (w / 2)
    t = np.clip((outer - far) / (outer - inner), 0, 1)
    out = np.asarray(im).copy()
    out[..., 3] = out[..., 3] * t * t * (3 - 2 * t)
    return Image.fromarray(out)


def cut(im, x, y, w, h):
    """The part of a whole frame's picture in this box (units of 3600 x 900)."""
    k = im.width / 3600
    return im.crop((round(x * k), round(y * k), round((x + w) * k), round((y + h) * k)))


def faded(im, colours, lift=1.35):
    """An old picture's colors, from its darkest to its lightest; its darks
    are lifted, as in a picture left in the light."""
    light = np.clip(np.asarray(im.convert("L"), float) / 255 * lift, 0, 1)
    steps = np.array([at for at, _ in colours])
    ramp = np.dstack([np.interp(light, steps, [c[k] for _, c in colours]) for k in range(3)])
    return Image.fromarray(ramp.round().astype(np.uint8)).convert("RGBA")


def on_its_shadow(im, across, down, half, high):
    """A prop's picture with the soft shadow it lays under itself."""
    w, h = im.size
    mask = Image.new("L", (w * 2, h * 2), 0)
    ImageDraw.Draw(mask).ellipse(((across - half) * w * 2, (down - high) * h * 2, (across + half) * w * 2, (down + high) * h * 2), fill=105)
    mask = mask.filter(ImageFilter.GaussianBlur(high * h * 0.7)).resize((w, h), Image.LANCZOS)
    out = Image.new("RGBA", (w, h), (58, 34, 44, 0))
    out.putalpha(mask)
    out.alpha_composite(im)
    return out


def in_the_shade(im, row0, row1, dark, until=None):
    """A picture with the shade it lays on whatever shows under it, from row
    to row of the frame, fading in at the top; to a place across, or all along."""
    w, h = im.size
    top, end = row0 / 900 * h, row1 / 900 * h
    column = Image.new("L", (1, h))
    column.putdata([round(255 * dark * min(1, (y - top) / (0.25 * (end - top)))) if top < y <= end else 0 for y in range(h)])
    out = Image.new("RGBA", (w, h), (38, 30, 44, 0))
    mask = column.resize((w, h))
    if until:
        end = round(until / 3600 * w)
        mask.paste(0, (end, 0, w, h))
        mask = mask.filter(ImageFilter.GaussianBlur(0.004 * w))
    out.putalpha(mask)
    out.alpha_composite(im)
    return out


def faded_out(im, box, over=70):
    """A light cut out of the frame, fading to nothing at the box's sides that
    lie inside the frame: its last faint tint would show the box's edge."""
    x, y, w, h = box
    k = im.width / w
    ramp = lambda n, start, end: np.minimum(np.clip(np.arange(n) / (over * k), 0, 1) if start else 1.0, np.clip((n - 1 - np.arange(n)) / (over * k), 0, 1) if end else 1.0) * np.ones(n)
    across, down = ramp(im.width, x > 0, x + w < 3600), ramp(im.height, y > 0, y + h < 900)
    a = np.asarray(im.getchannel("A"), float) * np.minimum(across[None, :], down[:, None])
    out = im.copy()
    out.putalpha(Image.fromarray(a.round().astype(np.uint8)))
    return out


def thins_left(im, start, end):
    """A cloud whose left end thins out to nothing, between these units of the
    picture: where it slides in, it must not end in a cut edge."""
    t = np.clip((np.arange(im.width) * 3600 / im.width - start) / (end - start), 0, 1)
    out = im.copy()
    out.putalpha(Image.fromarray((np.asarray(im.getchannel("A"), float) * (t * t * (3 - 2 * t))[None, :]).round().astype(np.uint8)))
    return out


def burning(im, colours, denser):
    """A light in other colors, by how dense it is: `colours` and `denser` (what
    its density is taken times) at stops from 0 to 255, straight between them."""
    a = np.asarray(im.getchannel("A"), float)
    stops, tones = zip(*colours)
    out = [np.interp(a, stops, [int(tone[i:i + 2], 16) for tone in tones]) for i in (1, 3, 5)]
    thick = np.clip(a * np.interp(a, *zip(*denser)), 0, 255)
    return Image.fromarray(np.stack([*out, thick], -1).round().astype(np.uint8))


def stale(work, camera, parts):
    """The parts painted before their place's latest render of that layer
    (`dry-lip` is painted from `dry`'s)."""
    for part in parts:
        painted = os.path.join(work, f"{camera}-{part}.png")
        renders = [os.path.join(work, f"{camera}-{layer}-meta.json") for layer in (part, part.rsplit("-", 1)[0])]
        if any(os.path.exists(r) and os.path.getmtime(r) > os.path.getmtime(painted) for r in renders):
            yield part


def of_another(work, camera, parts, place):
    """The parts whose latest render is another place's, where two places
    share a work folder and a layer's name."""
    for part in parts:
        meta = os.path.join(work, f"{camera}-{part}-meta.json")
        if os.path.exists(meta):
            with open(meta) as f:
                whose = json.load(f).get("place", place)
            if whose != place:
                yield f"{part} is {whose}'s"


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("place")
    a.add_argument("out", nargs="?", default=made_from.GAME)
    a.add_argument("--camera", default="panel")
    o = a.parse_args()
    os.makedirs(o.out, exist_ok=True)
    place = importlib.import_module(o.place + ".pictures")
    for name, (source, _) in getattr(place, "SOFT", {}).items():
        if source not in place.PICTURES:
            raise SystemExit(f"{o.place}: {name} is blurred from {source}, which is no picture of its own: name one of PICTURES")
    made = {}
    for name, (layer, size, quality) in place.PICTURES.items():
        paths = [os.path.join(o.work, f"{o.camera}-{part}.png") for part in layer.split("+")]
        missing = [os.path.basename(path) for path in paths if not os.path.exists(path)]
        if missing:
            print(f"{name}: no {', '.join(missing)}, left out")
            continue
        others = list(of_another(o.work, o.camera, layer.split("+"), o.place))
        if others:
            print(f"{name}: {', '.join(others)}, left out")
            continue
        for part in stale(o.work, o.camera, layer.split("+")):
            print(f"{name}: {part} is older than its render: paint it again")
        im = stacked(paths, None if name in getattr(place, "CUT", {}) else size)
        if name in getattr(place, "CUT", {}):
            if abs(im.width / im.height - 4) > 0.03:
                raise SystemExit(f"{name}: CUT takes its box out of a whole frame, but {layer} is a window's render, {im.width} x {im.height}: leave it out of CUT")
            im = cut(im, *place.CUT[name])
            if layer in getattr(place, "LIT", {}):
                im = faded_out(im, place.CUT[name])
        if abs(im.width / im.height * size[1] / size[0] - 1) > 0.03:
            raise SystemExit(f"{name}: its render is {im.width} x {im.height}, which {size[0]} x {size[1]} would squeeze: give it a CUT, or render its --window")
        made[name] = (im.convert("RGBa").resize(size, Image.LANCZOS).convert("RGBA") if im.size != size else im), quality
    for name, ends in getattr(place, "THINS_LEFT", {}).items():     # only what is as wide as the frame
        if name in made:
            made[name] = thins_left(made[name][0], *ends), made[name][1]
    for name, glow in getattr(place, "BURNING", {}).items():
        if name in made:
            made[name] = burning(made[name][0], *glow), made[name][1]
    for name, (inner, outer) in getattr(place, "ROUND", {}).items():
        if name in made:
            made[name] = rounded(made[name][0], inner, outer), made[name][1]
    for name, colours in getattr(place, "FADED", {}).items():
        if name in made:
            made[name] = faded(made[name][0], colours), made[name][1]
    for name, shadow in getattr(place, "SHADOW", {}).items():
        if name in made:
            made[name] = on_its_shadow(made[name][0], *shadow), made[name][1]
    for name, shade in getattr(place, "UNDER", {}).items():
        if name in made:
            made[name] = in_the_shade(made[name][0], *shade), made[name][1]
    for name, under in getattr(place, "BENEATH", {}).items():     # drawn, not rendered: see-through things
        if name in made:
            made[name] = Image.alpha_composite(under(made[name][0].size), made[name][0]), made[name][1]
    for name, finish in getattr(place, "FINISH", {}).items():    # a picture drawn from a place's own one
        if name in made:
            made[name] = finish(made[name][0], place.CUT[name]), made[name][1]
    for name, (source, units) in getattr(place, "SOFT", {}).items():
        if source in made:
            made[name] = soften(made[source][0], units, getattr(place, "CUT", {}).get(source)), 80
    for name, (im, quality) in made.items():
        file = os.path.join(o.out, name + ".webp")
        im = im.convert("RGB") if name in getattr(place, "OPAQUE", ()) else im
        lit = place.PICTURES.get(name, ("",))[0] in getattr(place, "LIT", {}) and name not in getattr(place, "SMOOTH", ())  # (a glow on the air itself)
        im.save(file, quality=quality, method=6, alpha_quality=LIT_CLEAR if lit else CLEAR)
        print(f"{name}.webp  {im.size[0]}x{im.size[1]}  {os.path.getsize(file) / 1024:.0f} KB")
    traced.trace(o.place, o.out)
    made_from.note(o.place, o.out)


if __name__ == "__main__":
    main()
