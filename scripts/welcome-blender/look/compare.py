"""Today beside new, a sheet for each size, title over sign-in.

  python compare.py <today's folder> <the new folder> <out folder>"""
import glob
import os
import sys

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
SIDES = "Hiện tại", "Bản mới"
SCREENS = {"title": "Màn mở đầu", "sign-in": "Màn đăng nhập"}
GAP, BAND, WIDE = 24, 64, 1500   # between pictures, a label's row, a picture at most


def picture(folder, screen, size):
    im = Image.open(os.path.join(folder, f"{screen}-{size}.png")).convert("RGB")
    k = min(1, WIDE / im.width, WIDE / im.height)
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


def sheet(today, new, size):
    rows = [(name, [picture(folder, screen, size) for folder in (today, new)]) for screen, name in SCREENS.items()]
    w, h = rows[0][1][0].size
    out = Image.new("RGB", (2 * w + 3 * GAP, len(rows) * (h + BAND) + GAP), "#1f1d22")
    pen, font = ImageDraw.Draw(out), ImageFont.truetype(FONT, 30)
    for r, (name, pair) in enumerate(rows):
        for c, (side, im) in enumerate(zip(SIDES, pair)):
            x, y = GAP + c * (w + GAP), r * (h + BAND)
            pen.text((x, y + BAND / 2), f"{side} · {name} · {size.replace('x', '×')}", "#f3ead6", font, anchor="lm")
            out.paste(im, (x, y + BAND))
    return out


def main():
    today, new, out = sys.argv[1:]
    os.makedirs(out, exist_ok=True)
    for file in sorted(glob.glob(os.path.join(new, "title-*.png"))):
        size = os.path.basename(file)[6:-4]
        sheet(today, new, size).save(os.path.join(out, f"so-sanh-{size}.jpg"), quality=90)
        print(size)


if __name__ == "__main__":
    main()
