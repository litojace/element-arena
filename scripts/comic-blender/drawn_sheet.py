"""A sheet of drawings that a comic plays one by one (apps/client/src/story/comic/
water/): each cut in tiles, and the map of where they lie. Who draws them packs
them with this: shallows_water (chapter 2's water), street_surge (chapter 7's
current)."""
import json
import os

import cv2
import numpy as np
from PIL import Image

F = np.float32
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "apps", "client", "src", "story", "comic", "scenery", "drawn")
WIDE = 2048  # the sheet's width, px
TILE = 32  # px; a drawing is kept as the tiles that hold any of it, so the air between its drops costs nothing
MARGIN = 4  # px of what lies over and under a tile, kept with it: WebP smears colour across a tile's edge into whatever the sheet has there
PITCH = TILE + 2 * MARGIN  # from one row of tiles to the next
SEEN = 3 / 255  # paler than this is nothing
TALLEST = 4096  # px: more than that no phone's canvas takes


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


def save(name, sheet, notes, quality):
    """Writes `name`'s sheet and its map, and says how much both are."""
    tall = sheet.shape[0]
    if tall > TALLEST:
        raise SystemExit(f"{name}: {WIDE} x {tall} px is more than a phone's canvas takes; fewer drawings or a smaller scale")
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name + ".webp")
    Image.fromarray((np.clip(sheet, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path, quality=quality, method=6, alpha_quality=90)
    with open(os.path.join(OUT, name + ".json"), "w") as f:
        json.dump(dict(scale=notes["scale"], tile=TILE, margin=MARGIN, across=WIDE // TILE, **{k: v for k, v in notes.items() if k != "scale"}), f, separators=(",", ":"))
        f.write("\n")
    return f"{WIDE} x {tall}, {os.path.getsize(path) / 1024:.0f} KB, {WIDE * tall * 4 / 1e6:.1f} MB decoded"
