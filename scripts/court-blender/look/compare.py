"""Sets court.spec's pictures side by side, today's left and the new right,
labelled in Vietnamese for the owner.

  python compare.py <folder of pictures> <out folder>
"""
import glob
import os
import sys

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"
BAR, GAP = 64, 12
INK, CREAM = (24, 18, 16), (250, 240, 218)
SCENES = dict(duel="Đấu 1 với 1", six="Sáu người, có chiêu cuối (dựng để thử)")
LEVELS = dict(high="Đồ họa Cao", low="Đồ họa Thấp")
# The ground's crops, a row each: (name of the part, what it shows)
CROPS = (("pillar", "Cột đá trái"), ("pillar-right", "Cột đá phải"), ("rock", "Tảng đá trên"), ("rock-low", "Tảng đá dưới"),
         ("rim", "Vách sau"), ("rim-left", "Góc trái sau"), ("rim-foot", "Mép trước"), ("middle", "Sàn giữa sân"), ("band", "Dải gió"))


def label(image, words):
    """The picture under a dark bar with what it shows."""
    out = Image.new("RGB", (image.width, image.height + BAR), INK)
    out.paste(image, (0, BAR))
    pen, size = ImageDraw.Draw(out), 34
    while pen.textlength(words, ImageFont.truetype(FONT, size)) > image.width - 32:
        size -= 1
    pen.text((16, BAR / 2), words, CREAM, ImageFont.truetype(FONT, size), anchor="lm")
    return out


def grid(rows):
    """Rows of pictures, one under another."""
    wide = max(sum(i.width for i in row) + GAP * (len(row) - 1) for row in rows)
    tall = sum(max(i.height for i in row) for row in rows) + GAP * (len(rows) - 1)
    out, y = Image.new("RGB", (wide, tall), INK), 0
    for row in rows:
        x = 0
        for image in row:
            out.paste(image, (x, y))
            x += image.width + GAP
        y += max(i.height for i in row) + GAP
    return out


def main(shots, out):
    os.makedirs(out, exist_ok=True)
    opened = lambda name: Image.open(f"{shots}/{name}").convert("RGB")
    both = lambda rest, what: [label(opened(f"today-{rest}"), f"Hiện tại · {what}"), label(opened(f"new-{rest}"), f"Bản mới · {what}")]

    def save(name, rows):
        sheet = grid(rows)
        sheet.save(f"{out}/{name}.jpg", quality=90)
        print(f"{name}.jpg {sheet.width}x{sheet.height}")

    for size in ("844", "667", "1440"):
        for level, words in LEVELS.items():
            if not os.path.exists(f"{shots}/new-ground-{size}-{level}-whole.jpg"):
                continue
            screen = f"{size}, {words}"
            save(f"san-trong-{size}-{level}", [both(f"ground-{size}-{level}-{part}.jpg", f"{name} · {screen}") for part, name in (("whole", "Sân trống"), ("around", "Cả vùng quanh sân"))])
            for scene, name in SCENES.items():
                shown = sorted(glob.glob(f"{shots}/new-{scene}-{size}-{level}-*.png"), key=lambda p: int(p.rsplit("-", 1)[1][:-4]))
                rests = [os.path.basename(p)[len("new-"):] for p in shown]
                save(f"{scene}-{size}-{level}", [both(rest, f"{name} · {screen} · cùng khoảnh khắc {i + 1}") for i, rest in enumerate(rests)])
    save("soi-gan", [both(f"ground-844-high-{part}.jpg", name) for part, name in CROPS])
    states = (("whole", "Nguyên"), ("cracked", "Nứt"), ("crumbled", "Vỡ"))
    save("vat-che-ba-trang-thai", [[label(opened(f"new-ground-844-high-cover{i}-{state}.jpg"), f"Bản mới · {name} · {words} (minh họa)") for state, words in states] for i, name in ((0, "Cột đá"), (2, "Tảng đá thấp"))])


if __name__ == "__main__":
    main(*sys.argv[1:3])
