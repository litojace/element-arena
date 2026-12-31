"""Today's panel above the new one, both sizes side by side, for approval.

  python above.py <panels' folder> <comic-seconds> <out.jpg>
"""
import sys

from PIL import Image, ImageDraw, ImageFont

GAP, BAR = 16, 44


def main():
    folder, moment, out = sys.argv[1:]
    font = ImageFont.load_default(30)
    pairs = [[Image.open(f"{folder}/{moment}s-{size}-{which}.png").convert("RGB") for which in ("today", "new")] for size in ("844x390", "667x375")]
    sheet = Image.new("RGB", (sum(p[0].width + GAP for p in pairs) - GAP, 2 * (max(p[0].height for p in pairs) + BAR)), "#f4ead6")
    draw, x = ImageDraw.Draw(sheet), 0
    for pair, size in zip(pairs, ("844x390", "667x375")):
        for row, (im, name) in enumerate(zip(pair, ("A today", "B new"))):
            y = row * sheet.height // 2
            draw.text((x + 12, y + 4), f"{name}, {size}", "#231a16", font)
            sheet.paste(im, (x, y + BAR))
        x += pair[0].width + GAP
    sheet.save(out, quality=86)


if __name__ == "__main__":
    main()
