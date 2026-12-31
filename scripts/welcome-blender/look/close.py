"""Each part of the ship with its champion, today beside new, from the title's
844x390 picture (three pixels to a deck unit).

  python close.py <today's folder> <the new folder> <out folder>"""
import os
import sys

from PIL import Image, ImageDraw, ImageFont

from compare import BAND, FONT, GAP, SIDES

SHARP, HALF, TALL = 3, 422, 390
# Vietnamese name: the box in deck units (left, right, from, up to)
PARTS = {
    "Terradon · boong trên": (-422, -292, 148, 270),
    "Tidefin · bánh lái": (-340, -225, 148, 262),
    "Voltkit · la bàn": (-415, -285, 5, 148),
    "Kindlejack · bếp": (-290, -150, 5, 160),
    "Mystowl · bàn hải đồ": (-185, -65, 68, 205),
    "Halcyra · lan can, đèn lồng": (115, 225, 115, 245),
    "Lumoth · chòi canh": (185, 300, 190, 325),
    "Mossloth · võng": (230, 372, 105, 205),
    "Shadopus · rương vàng": (150, 285, 8, 155),
    "Astrabun · chuông tàu": (272, 422, 8, 160),
}
COLUMNS = 2


def part(folder, box):
    left, right, low, high = box
    im = Image.open(os.path.join(folder, "title-844x390.png")).convert("RGB")
    return im.crop([SHARP * n for n in (left + HALF, TALL - high, right + HALF, TALL - low)])


def main():
    today, new, out = sys.argv[1:]
    os.makedirs(out, exist_ok=True)
    pairs = [(name, [part(folder, box) for folder in (today, new)]) for name, box in PARTS.items()]
    w = max(im.width for _, pair in pairs for im in pair)
    h = max(im.height for _, pair in pairs for im in pair)
    cell = 2 * w + 2 * GAP
    rows = -(-len(pairs) // COLUMNS)
    sheet = Image.new("RGB", (COLUMNS * cell + GAP, rows * (h + BAND) + GAP), "#1f1d22")
    pen, font = ImageDraw.Draw(sheet), ImageFont.truetype(FONT, 22)
    for i, (name, pair) in enumerate(pairs):
        for c, (side, im) in enumerate(zip(SIDES, pair)):
            x, y = GAP + (i % COLUMNS) * cell + c * (w + GAP), i // COLUMNS * (h + BAND)
            pen.text((x, y + BAND / 2), side + ("" if c else " · " + name), "#f3ead6", font, anchor="lm")
            sheet.paste(im, (x, y + BAND))
    sheet.save(os.path.join(out, "can-canh-3x.jpg"), quality=90)


if __name__ == "__main__":
    main()
