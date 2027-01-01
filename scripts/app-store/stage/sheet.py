"""Puts the finished pictures on sheets to look at or send.

  python sheet.py set <folder> <out.jpg>
      every picture of a device two by two, then all of them at the size a
      search result shows
  python sheet.py beside <approved folder> <new folder> <out folder>
      one sheet a picture: the approved one on the left, the new one on the right
"""
import glob
import os
import sys

from PIL import Image

GAP = 24
WIDE = 1488         # a picture on a sheet
SMALL = 600         # the same in a search result
BACK = (24, 22, 28)


def pictures(folder):
    """A device's pictures in the order they are uploaded (1-raid.jpg …)."""
    found = glob.glob(os.path.join(folder, "[0-9]*-*.jpg"))
    if not found:
        raise SystemExit(f"{folder}: no pictures (1-raid.jpg …) in it")
    return sorted(found, key=lambda f: int(os.path.basename(f).split("-")[0]))


def at(file, wide):
    im = Image.open(file).convert("RGB")
    return im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)


def grid(images, columns):
    """The images in rows, all of one size."""
    w, h = images[0].size
    rows = -(-len(images) // columns)
    sheet = Image.new("RGB", (columns * (w + GAP) + GAP, rows * (h + GAP) + GAP), BACK)
    for i, im in enumerate(images):
        sheet.paste(im, (GAP + i % columns * (w + GAP), GAP + i // columns * (h + GAP)))
    return sheet


def whole_set(folder, out):
    files = pictures(folder)
    big = grid([at(f, WIDE) for f in files], 2)
    small = grid([at(f, SMALL) for f in files], 5)
    sheet = Image.new("RGB", (max(big.width, small.width), big.height + small.height), BACK)
    sheet.paste(big, (0, 0))
    sheet.paste(small, (0, big.height))
    sheet.save(out, quality=90)
    print("wrote", out)


def beside(approved, new, out):
    os.makedirs(out, exist_ok=True)
    for file in pictures(new):
        name = os.path.basename(file)
        before = os.path.join(approved, name)
        if not os.path.exists(before):
            raise SystemExit(f"{before}: no approved picture to put beside {file}")
        grid([at(before, WIDE), at(file, WIDE)], 2).save(os.path.join(out, name), quality=90)
        print("wrote", os.path.join(out, name))


if __name__ == "__main__":
    what, *args = sys.argv[1:] or [""]
    if what == "set" and len(args) == 2:
        whole_set(*args)
    elif what == "beside" and len(args) == 3:
        beside(*args)
    else:
        raise SystemExit(__doc__)
