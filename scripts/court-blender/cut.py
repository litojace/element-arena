"""Cuts a model's painted parts into the pictures the game draws.

  python cut.py <work folder> <painted folder> <model id>

  <id>-floor   the bare floor, on its own for the results' stage
  <id>-dress   what the match adds to it: loose sand, the shade of the cover
  <id>-back    what stands past its back wall     <id>-front  below its front edge
  <id>-around  the wide surround                  <id>-cover  the cover, side by side
  <id>-shade   where pieces come and go: each one's shade, side by side
  <id>-cover.json  where each piece lies in those pictures
  <id>-near    what of the surround is looked at closely, side by side, for a
               court that names it in its near.py   <id>-near.json  where each goes

A layout has the parts it needs (render.py): only a duel court has a match's
own floor, walls and stands; a raid arena may have no cover at all.

Each is as sharp as a phone or a desktop shows it, which for the calm ground
is less than what it was painted at. A court whose pictures come out heavy
names another WebP quality for some of them in its own quality.py. One whose
cover reached past its footprint before says how far each piece may, in its
own spill.py; the most it may ask for is in today_spill.json. A floor that came
out a shade grayer than it was is turned to its color in its own tone.py.
"""
import importlib.util
import json
import os
import sys

import courtkit  # noqa: F401
import numpy as np
from noise import smooth
from PIL import Image, ImageFilter
from scipy import ndimage as nd

from tone import toned

# Picture px to a game px, and the WebP quality.
SHARP = dict(floor=(1.5, 84), dress=(1.5, 82), back=(2.0, 84), front=(2.0, 82), around=(0.5, 80), cover=(2.0, 90), shade=(1.0, 84), near=(1.0, 88))
FADE = 16  # px over which a near picture goes over into the surround it was cut from
CRISP = ImageFilter.UnsharpMask(radius=1.0, percent=70, threshold=0)  # what making it smaller took
SHADE_FADE = 10  # px of the game over which a shade in a piece's own picture ends at its edge
SPILL = dict(above=1.5, left=1.5, right=1.5)  # px of the game a piece's ink may reach past its footprint
APART = 4  # px between two pieces of cover in their picture


def read(work, part):
    with open(os.path.join(work, part + "-meta.json")) as f:
        meta = json.load(f)
    return Image.open(os.path.join(work, part + ".png")), meta["window"], meta["scale"]


def window(image, meta_window, scale, x0, x1, y0, y1):
    """A part of a painted picture, by the game's px."""
    left, _, top, _ = meta_window
    return image.crop(tuple(round(v * scale) for v in (x0 - left, y0 - top, x1 - left, y1 - top)))


def added(bare, dressed):
    """What the dressed floor adds, as a picture to lay over the bare one:
    clear wherever the two are alike."""
    a, b = (np.asarray(i.convert("RGB"), np.float32) / 255 for i in (bare, dressed))
    size = a.shape[1] / 1600
    apart = nd.gaussian_filter(np.abs(a - b).max(-1), 1.2 * size)
    # Wide enough round each thing that its edge lies on ground both share.
    near = nd.gaussian_filter((nd.maximum_filter(apart, round(6 * size)) > 0.035).astype(np.float32), 2.0 * size)
    near = nd.binary_opening(near > 0.5, iterations=round(3 * size)).astype(np.float32)
    alpha = smooth(0.15, 0.85, nd.gaussian_filter(near, 2.5 * size))
    return Image.fromarray((np.dstack([b * (alpha > 0)[..., None], alpha]) * 255 + 0.5).astype(np.uint8), "RGBA")


def past(piece, wide, sharp):
    """How far a piece of cover is drawn past its footprint, `wide` px across,
    in px of the game: the picture has the same room all round it."""
    room = (piece.width / sharp - wide) / 2
    solid = np.asarray(piece)[..., 3] > 128
    rows, columns = (np.flatnonzero(solid.any(axis)) / sharp - room for axis in (1, 0))
    return {"above": float(-rows[0]), "left": float(-columns[0]), "right": float(columns[-1] + 1 / sharp - wide)}


def keep_in(piece, foot, sharp, name, spill):
    """A piece of cover is drawn inside its solid footprint. Above its back
    edge it would hide whoever stands behind it; past its sides it would look
    solid where it isn't."""
    over = past(piece, foot["w"], sharp)
    print(f"{name}: past its footprint, in px: " + ", ".join(f"{side} {px:.1f}" for side, px in over.items()))
    if any(px > spill[side] for side, px in over.items()):
        raise SystemExit(f"{name} is drawn past its footprint {foot} by {over}, and may by {spill}")


def shade_of(bare, shaded, scale):
    """The shade a piece throws, as one ink of its own, thicker and thinner:
    laid over the bare floor it gives the shaded one."""
    # The grain of two renders differs, the shade is soft: compare them blurred.
    a, b = (nd.gaussian_filter(np.asarray(i.convert("RGB"), np.float32) / 255, (1.5 * scale, 1.5 * scale, 0)) for i in (bare, shaded))
    gone = np.clip(a - b, 0, 1)
    dark = gone.max(-1) > 0.05
    if not dark.any():
        raise SystemExit("a piece of cover throws no shade on the floor")
    # The most ink any color asks for, and the color that ink then has.
    thick = (gone / np.maximum(a, 0.02)).max(-1)[dark]
    ink = np.clip(((b - a)[dark] / thick[:, None] + a[dark]), 0, 1).mean(0)
    way = a - ink
    alpha = np.clip((gone * way).sum(-1) / np.maximum((way * way).sum(-1), 1e-4), 0, 1)
    alpha = np.clip((alpha - 0.02) / 0.98, 0, 1)
    out = np.dstack([np.broadcast_to(ink, a.shape), alpha])
    return Image.fromarray((out * 255 + 0.5).astype(np.uint8), "RGBA")


# The faintest shade one sees (of 255), and the faintest that is no mistake at a
# picture's edge: there it fades out over so many px.
SEEN, FAINT, FADES = 12, 24, 10
CLEAR = 2  # and what nobody can see, in the middle of a floor or at an edge


def ended(shade, floor_window, name, scale):
    """The shade, gone before its picture's edge, or it would end in a straight line
    on the floor; only the court's own edge may end it."""
    alpha = np.asarray(shade)[..., 3].astype(np.float32)
    x0, x1, y0, y1 = floor_window
    edges = dict(left=(x0 > 0, 1, False), right=(x1 < 1600, 1, True), top=(y0 > 0, 0, False), bottom=(y1 < 900, 0, True))
    faint = False
    for side, (inside, axis, far) in edges.items():
        most = np.take(alpha, -1 if far else 0, axis).max()
        if not inside or most <= SEEN:
            continue
        if most > FAINT:
            raise SystemExit(f"{name} is cut off at its {side}: {most:.0f} of 255 there (shadeWindows in windows.ts)")
        ramp = np.clip(np.arange(alpha.shape[axis]) / (FADES * scale), 0, 1)
        ramp = ramp[::-1] if far else ramp
        alpha, faint = alpha * (ramp[None] if axis else ramp[:, None]), True
    if faint:
        shade = shade.copy()
        shade.putalpha(Image.fromarray((alpha + 0.5).astype(np.uint8)))
    return shade


def trimmed(shade, lies):
    """A shade without the clear room round it: every px of it is laid on the floor
    each frame, seen or not. Its own px are the world's (`SHARP`)."""
    seen = np.asarray(shade)[..., 3] > CLEAR
    rows, columns = (np.flatnonzero(seen.any(axis)) for axis in (1, 0))
    y0, x0 = max(0, rows[0] - 1), max(0, columns[0] - 1)
    y1, x1 = min(shade.height, rows[-1] + 2), min(shade.width, columns[-1] + 2)
    return shade.crop((x0, y0, x1, y1)), dict(x=lies["x"] + int(x0), y=lies["y"] + int(y0), w=int(x1 - x0), h=int(y1 - y0))


def on_its_shade(piece, piece_at, shade, lies):
    """A piece that rises and sinks, with its shade under it in one picture, so
    the two come and go together. What the picture has no room for fades out."""
    sharp = piece.width / (piece_at[1] - piece_at[0])
    under = Image.new("RGBA", piece.size)
    shade = shade.resize((round(lies["w"] * sharp), round(lies["h"] * sharp)), Image.LANCZOS)
    under.paste(shade, (round((lies["x"] - piece_at[0]) * sharp), round((lies["y"] - piece_at[2]) * sharp)))
    down, across = (np.minimum(k := np.arange(n) + 0.5, n - k) / sharp for n in (piece.height, piece.width))
    ends = smooth(0, SHADE_FADE, down)[:, None] * smooth(0, SHADE_FADE, across)[None]
    alpha = np.asarray(under)[..., 3] * ends
    under.putalpha(Image.fromarray((alpha + 0.5).astype(np.uint8)))
    return Image.alpha_composite(under, piece)


def side_by_side(images, tuck=False):
    """Pictures in one row, and where each lies in it. `tuck`: a small one goes
    under an earlier one where the row leaves it room."""
    places, x, tall, room = [], 0, max(i.height for i in images), []
    for image in images:
        w, h = image.size
        spot = next((s for s in room if s["w"] >= w and s["h"] >= h), None)
        if spot:
            places.append(dict(x=spot["x"], y=spot["y"], w=w, h=h))
            spot["x"] += w + APART
            spot["w"] -= w + APART
            continue
        places.append(dict(x=x, y=0, w=w, h=h))
        if tuck:
            room.append(dict(x=x, y=h + APART, w=w, h=tall - h - APART))
        x += w + APART
    sheet = Image.new("RGBA", (x - APART, tall))
    for image, place in zip(images, places):
        sheet.paste(image, (place["x"], place["y"]))
    return sheet, places


def own(folder, module, name, usual):
    """What a court's own `module` changes of the usual, if it has one."""
    if not importlib.util.find_spec(f"{folder}.{module}"):
        return usual
    changed = getattr(importlib.import_module(f"{folder}.{module}"), name)
    if unknown := changed.keys() - usual.keys():
        raise SystemExit(f"cut.py: {folder}/{module}.py names what we don't have: {sorted(unknown)}")
    return usual | changed


def tone(folder):
    """The color a court's floor is turned toward, how far, and how light it is then;
    its tone.py: `TONE = dict(toward="#9698ba", how=0.6)`."""
    return own(folder, "tone", "TONE", dict(toward="#808080", how=0, light_by=1))


def shades(folder):
    """How a court's shades are cut; its shades.py: `SHADES = dict(trim=True)` leaves
    out the clear room round each, which shows nothing."""
    return own(folder, "shades", "SHADES", dict(trim=False))


def qualities(folder):
    """Each part's WebP quality; a court's quality.py: `QUALITY = dict(floor=78)`."""
    return own(folder, "quality", "QUALITY", {part: quality for part, (_, quality) in SHARP.items()})


def spills(folder, pieces):
    """How far each piece of cover may reach; a court's spill.py, by the
    piece's number: `SPILL = {2: dict(above=5, left=3)}`."""
    each = own(folder, "spill", "SPILL", dict.fromkeys(range(pieces), SPILL))
    return {i: SPILL | wider for i, wider in each.items()}


class Cutter:
    def __init__(self, work, out, model, quality, spill, shades, tone, comes):
        self.work, self.out, self.model, self.total = work, out, model, 0
        self.quality, self.spill, self.shades, self.tone = quality, spill, shades, tone
        self.comes = comes

    def save(self, part, image, wide):
        sharp, quality = SHARP[part][0], self.quality[part]
        size = round(wide * sharp), round(image.height * wide * sharp / image.width)
        path = os.path.join(self.out, f"{self.model}-{part}.webp")
        if part not in ("dress", "cover", "shade", "near"):
            image = image.convert("RGB")
        image.resize(size, Image.LANCZOS).filter(CRISP).save(path, quality=quality, method=6, alpha_quality=90)
        self.total += os.path.getsize(path)
        print(f"{self.model}-{part}.webp  {size[0]}x{size[1]}  {os.path.getsize(path) / 1024:.0f} KB")

    def floor(self, has_dress):
        """The floor, what lies past its two long edges, and a match's own."""
        whole, at, scale = read(self.work, "court")
        x0, x1, top, bottom = at
        floor = window(whole, at, scale, x0, x1, 0, 900)
        self.save("floor", self.in_tone(floor), x1 - x0)
        if top < 0:
            self.save("back", window(whole, at, scale, x0, x1, top, 0), x1 - x0)
        if bottom > 900:
            self.save("front", window(whole, at, scale, x0, x1, 900, bottom), x1 - x0)
        if has_dress:
            self.save("dress", added(floor, read(self.work, "dress")[0].resize(floor.size, Image.LANCZOS)), x1 - x0)

    def in_tone(self, floor):
        """The floor in the color its court's tone.py asks for: the picture one sees,
        not the one the shades are measured on."""
        if not self.tone["how"] and self.tone["light_by"] == 1:
            return floor
        image = np.asarray(floor.convert("RGB"), np.float32) / 255
        return Image.fromarray((toned(image, **self.tone) * 255 + 0.5).astype(np.uint8))

    def around(self):
        around, at, _ = read(self.work, "around")
        self.save("around", around, at[1] - at[0])

    def near(self, windows):
        """Parts of the surround again, sharper, each clear at its edges."""
        whole, at, scale = read(self.work, "around")
        images = []
        for x0, x1, y0, y1 in windows:
            image = window(whole, at, scale, x0, x1, y0, y1).convert("RGB")
            across, down = (np.minimum(np.arange(n), np.arange(n)[::-1]) / scale for n in image.size)
            clear = smooth(0, FADE, np.minimum(across[None], down[:, None]))
            image.putalpha(Image.fromarray((clear * 255 + 0.5).astype(np.uint8)))
            images.append(image)
        sheet, places = side_by_side(images, tuck=True)
        self.save("near", sheet, sheet.width / scale)
        k = SHARP["near"][0] / scale
        self.places("near", [{"at": dict(x=x0, y=y0, w=x1 - x0, h=y1 - y0), "from": {side: px * k for side, px in place.items()}}
                             for (x0, x1, y0, y1), place in zip(windows, places)])

    def places(self, part, places):
        with open(os.path.join(self.out, f"{self.model}-{part}.json"), "w") as f:
            json.dump(places, f, indent=2)
            f.write("\n")

    def piece(self, part, foot, spill):
        image, at, _ = read(self.work, part)
        sharp = SHARP["cover"][0]
        piece = image.resize((round((at[1] - at[0]) * sharp), round((at[3] - at[2]) * sharp)), Image.LANCZOS)
        keep_in(piece, foot, sharp, part, spill)
        if part == f"cover-{self.comes}":
            return on_its_shade(piece, at, *self.shade(f"shade-{self.comes}"))
        return piece

    def shade(self, part):
        """One piece's shade, and where on the floor it lies."""
        shaded, at, scale = read(self.work, part)
        whole, floor_at, floor_scale = read(self.work, "court")
        if scale != floor_scale:
            raise SystemExit(f"{part} is painted at {scale}, the floor at {floor_scale}: they can't be compared")
        x0, x1, y0, y1 = at
        shade = ended(shade_of(window(whole, floor_at, floor_scale, x0, x1, y0, y1), shaded, scale), at, part, scale)
        sharp = SHARP["shade"][0]
        shade, lies = shade.resize((round((x1 - x0) * sharp), round((y1 - y0) * sharp)), Image.LANCZOS), dict(x=x0, y=y0, w=x1 - x0, h=y1 - y0)
        return trimmed(shade, lies) if self.shades["trim"] else (shade, lies)

    def cover(self, feet, parts):
        """Every piece in one picture; its lit look and its shade where it has them."""
        places = [dict(foot=foot) for foot in feet]
        looks = [("from", f"cover-{i}", i) for i in range(len(feet))]
        looks += [("lit", part, int(part.partition("-")[2])) for part in parts if part.startswith("lit-")]
        sheet, at = side_by_side([self.piece(part, feet[i], self.spill[i]) for _, part, i in looks])
        for (look, _, i), place in zip(looks, at):
            places[i][look] = place
        self.save("cover", sheet, sheet.width / SHARP["cover"][0])
        if "shade-0" in parts:
            shades = [self.shade(f"shade-{i}") for i in range(len(feet))]
            sheet, at = side_by_side([image for image, _ in shades])
            for place, (_, lies), where in zip(places, shades, at):
                place["shade"] = {"at": lies, "from": where}
            self.save("shade", sheet, sheet.width / SHARP["shade"][0])
        self.places("cover", places)


def main(work, out, model):
    with open(os.path.join(work, "layout.json")) as f:
        layout = json.load(f)
    os.makedirs(out, exist_ok=True)
    parts, cutter = layout["windows"], Cutter(work, out, model, qualities(layout["folder"]), spills(layout["folder"], len(layout["cover"])), shades(layout["folder"]), tone(layout["folder"]), layout.get("comes"))
    cutter.floor("dress" in parts)
    cutter.around()
    if importlib.util.find_spec(f"{layout['folder']}.near"):
        cutter.near(importlib.import_module(f"{layout['folder']}.near").NEAR)
    if layout["cover"]:
        cutter.cover(layout["cover"], parts)
    print(f"{model}: {cutter.total / 1024:.0f} KB in all")


if __name__ == "__main__":
    main(*sys.argv[1:4])
