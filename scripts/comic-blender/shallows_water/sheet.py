"""Packs the painted drawings on one sheet and writes down where each lies:
what the game plays (apps/client/src/story/comic/water/).

  python -m shallows_water.sheet <work folder> [--low]   (from scripts/comic-blender)
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import cv2  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

from shallows_water import breaker, brush, stage  # noqa: E402
from shallows_water.drawings import CLIPS, STILL  # noqa: E402

F = np.float32
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "..", "apps", "client", "src", "story", "comic", "scenery", "drawn")
WIDE = 2048  # the sheet's width, px
TILE = 32  # px; a drawing is kept as the tiles that hold any of it, so the air between its drops costs nothing
MARGIN = 4  # px of what lies over and under a tile, kept with it: WebP smears colour across a tile's edge into whatever the sheet has there
PITCH = TILE + 2 * MARGIN  # from one row of tiles to the next
SEEN = 3 / 255  # paler than this is nothing


def name_of(t):
    return f"t{t:+05d}"


def small(picture, k):
    """A painted picture shrunk to the sheet's scale, each pixel's colour
    weighed by how much it hides."""
    weighed = np.dstack([picture[..., :3] * picture[..., 3:], picture[..., 3]]).astype(F)
    size = round(picture.shape[1] * k), round(picture.shape[0] * k)
    shrunk = cv2.resize(weighed, size, interpolation=cv2.INTER_AREA)
    return np.dstack([shrunk[..., :3] / np.maximum(shrunk[..., 3:], 1e-4), shrunk[..., 3]])


def trimmed(picture):
    """What there is of a picture, and where it begins (column, row)."""
    there = picture[..., 3] > SEEN
    rows, cols = np.flatnonzero(there.any(1)), np.flatnonzero(there.any(0))
    r, c = slice(rows[0], rows[-1] + 1), slice(cols[0], cols[-1] + 1)
    return picture[r, c], (int(c.start), int(r.start))


def tiled(picture):
    """The tiles of a picture that hold anything: their pixels (MARGIN more
    above and below), and runs of them as [first cell, how many, ...], cells counted along its rows."""
    h, w = picture.shape[:2]
    down, across = -(-h // TILE), -(-w // TILE)
    whole = np.zeros((down * TILE + 2 * MARGIN, across * TILE, 4), F)
    whole[MARGIN:MARGIN + h, :w] = picture
    bands = np.stack([whole[r * TILE:(r + 1) * TILE + 2 * MARGIN] for r in range(down)])
    cells = bands.reshape(down, PITCH, across, TILE, 4).swapaxes(1, 2).reshape(-1, PITCH, TILE, 4)
    held = np.flatnonzero((cells[:, MARGIN:-MARGIN, :, 3] > SEEN).any((1, 2)))
    begins = np.flatnonzero(np.diff(held, prepend=-2) != 1)
    lengths = np.diff(begins, append=len(held))
    return cells[held], [int(n) for pair in zip(held[begins], lengths) for n in pair]


def laid(tiles):
    """Every tile on one sheet, in rows."""
    across = WIDE // TILE
    down = -(-len(tiles) // across)
    sheet = np.zeros((down * across, PITCH, TILE, 4), F)
    sheet[:len(tiles)] = tiles
    return sheet.reshape(down, across, PITCH, TILE, 4).swapaxes(1, 2).reshape(down * PITCH, WIDE, 4)


def packed(name, clips, picture_of, place, scale, still, quality):
    """Every drawing of `clips` on one sheet, and its map, both called `name`.
    `picture_of(t)`: that moment painted, at the sheet's scale. `place`: where
    the picture's corner lies from where the water lands, in units. A clip that
    says where it loops from is there again at its end, and goes on, for ever."""
    tiles, mapped = [], []
    for front, until, glides, melts_from, moments, *loops_from in clips:
        drawings = []
        for t in moments:
            cut, (left, top) = trimmed(picture_of(t))
            held, runs = tiled(cut)
            drawings.append(dict(at=t, left=round(left / scale + place[0], 2), top=round(top / scale + place[1], 2),
                                 w=cut.shape[1], h=cut.shape[0],
                                 tile=sum(map(len, tiles)), runs=runs))
            tiles.append(held)
        mapped.append(dict(front=front, until=until, glides=glides, meltsFrom=melts_from, **({"loopsFrom": loops_from[0]} if loops_from else {}), drawings=drawings))
    sheet = laid(np.concatenate(tiles))
    tall = sheet.shape[0]
    if tall > 4096:
        raise SystemExit(f"sheet: {name}: {WIDE} x {tall} px is more than a phone's canvas takes; fewer drawings or a smaller --scale")
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + ".webp")
    Image.fromarray((np.clip(sheet, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path, quality=quality, method=6, alpha_quality=90)
    with open(os.path.join(OUT, name + ".json"), "w") as f:
        json.dump(dict(scale=scale, tile=TILE, margin=MARGIN, across=WIDE // TILE, still=still, clips=mapped), f, separators=(",", ":"))
        f.write("\n")
    notes = sum(len(c["drawings"]) for c in mapped)
    print(f"{name}: {notes} drawings, {WIDE} x {tall}, {os.path.getsize(path) / 1024:.0f} KB, {WIDE * tall * 4 / 1e6:.1f} MB decoded")


def options():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--scale", type=float, default=0.56, help="px for each of the picture's units (900 to a panel's height)")
    a.add_argument("--low", action="store_true", help="the sheet of a phone on Low graphics")
    a.add_argument("--quality", type=int, default=74)
    o = a.parse_args()
    with open(os.path.join(o.work, "meta.json")) as f:
        return o, json.load(f)


def main():
    o, meta = options()
    x0, _, r0, _ = meta["window"]
    hit_unit, hit_row, _ = stage.PANEL.seen(*stage.HIT, 0.0)

    def picture_of(t):
        render = np.load(os.path.join(o.work, name_of(t) + "-light.npy"))
        return small(brush.painted(render, meta["scale"], float(breaker.film(t / 1000))), o.scale / meta["scale"])

    packed("shallows-breaker" + ("-low" if o.low else ""),
           [(it.front, it.until, it.glides, it.melts_from, it.low if o.low else it.at) for it in CLIPS],
           picture_of, (x0 - hit_unit, r0 - hit_row), o.scale, STILL, o.quality)


if __name__ == "__main__":
    main()
