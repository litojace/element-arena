"""Contact sheets of the pictures in results-2-0-shots/.

grid:    python3 scripts/results-2-0/sheet.py grid <folder> <out.webp> <cols> name...
compare: python3 scripts/results-2-0/sheet.py compare <out.webp> "Hiện tại=<png>" "A=<png>" ...
"""
import sys
from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK, CREAM = (24, 24, 28), (246, 240, 222)


def labelled(path, label, width):
    im = Image.open(path).convert("RGB")
    im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    head = 46
    out = Image.new("RGB", (width, im.height + head), INK)
    ImageDraw.Draw(out).text((10, 8), label, font=ImageFont.truetype(FONT, 24), fill=CREAM)
    out.paste(im, (0, head))
    return out


def grid(cells, cols, gap=16):
    w = max(c.width for c in cells)
    h = max(c.height for c in cells)
    rows = -(-len(cells) // cols)
    out = Image.new("RGB", (cols * (w + gap) + gap, rows * (h + gap) + gap), INK)
    for i, c in enumerate(cells):
        out.paste(c, (gap + i % cols * (w + gap), gap + i // cols * (h + gap)))
    return out


if __name__ == "__main__":
    if sys.argv[1] == "grid":
        folder, out, cols, names = sys.argv[2], sys.argv[3], int(sys.argv[4]), sys.argv[5:]
        cells = [labelled(f"{folder}/{n}.png", n, 852) for n in names]
    else:
        out, cols = sys.argv[2], 1
        cells = [labelled(a.split("=", 1)[1], a.split("=", 1)[0], 1704) for a in sys.argv[3:]]
    grid(cells, cols).save(out, quality=88)
