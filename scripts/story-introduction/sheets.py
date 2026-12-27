"""Lays the demo's pictures out as labeled sheets for the owner (labels in
Vietnamese, their language).

    python3 sheets.py <shots folder> <out folder>

The shots come from lobby.spec.ts, screens.spec.ts and premiere.spec.ts.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
INK, PAPER, GREEN = "#141416", "#f4ead5", "#a6e06e"
GAP, HEAD, SIDE = 16, 64, 250

SIZES = {667: "iPhone nhỏ 667×375", 852: "iPhone 852×393", 1024: "iPad 1024×768", 1440: "Máy tính 1440×900"}
MOMENTS = [
    ("before", "Chưa bắt đầu"),
    ("underway", "Đang chơi"),
    ("between", "Chương mới mở"),
    ("done", "Đã xem hết"),
]


def font(size):
    return ImageFont.truetype(FONT, size)


def sheet(out, title, columns, rows, cell):
    """`rows`: (label, [picture path per column]). `cell`: a picture's width."""
    pictures = [
        [Image.open(p).convert("RGB") if p else None for p in paths] for _, paths in rows
    ]
    fit = lambda im: im.resize((cell, round(im.height * cell / im.width)), Image.LANCZOS)
    pictures = [[im and fit(im) for im in row] for row in pictures]
    heights = [max(im.height for im in row if im) for row in pictures]
    side = SIDE if any(label for label, _ in rows) else GAP
    width = side + len(columns) * (cell + GAP)
    page = Image.new("RGB", (width, 2 * HEAD + sum(h + GAP for h in heights)), INK)
    draw = ImageDraw.Draw(page)
    draw.text((GAP, 14), title, font=font(30), fill=PAPER)
    for i, column in enumerate(columns):
        draw.text((side + i * (cell + GAP), HEAD + 14), column, font=font(28), fill=GREEN)
    y = 2 * HEAD
    for (label, _), row, height in zip(rows, pictures, heights):
        draw.multiline_text((GAP, y + 10), label, font=font(24), fill=PAPER, spacing=8)
        for i, im in enumerate(row):
            if im:
                page.paste(im, (side + i * (cell + GAP), y))
        y += height + GAP
    page.save(out, quality=80, optimize=True)
    print(out, page.size)


def main(shots: Path, out: Path):
    out.mkdir(parents=True, exist_ok=True)
    three = ["Bây giờ", "Kiểu A · mẩu truyện tranh", "Kiểu B · nửa thứ hai của PLAY"]

    def lobby(w, n, moment, lang="en"):
        at = f"{lang}-{w}-{n}"
        return [shots / f"{at}-today.png", shots / f"{at}-A-{moment}.png", shots / f"{at}-B-{moment}.png"]

    sheet(out / "0-lobby-choose.jpg", "Sảnh: chọn A hay B (iPhone 852×393)", three,
          [("Một mình,\nchưa bắt đầu", lobby(852, 1, "before")),
           ("Một mình,\nđang chơi", lobby(852, 1, "underway")),
           ("Tổ đội 2,\nđang chơi", lobby(852, 2, "underway"))], 1000)
    for w, name in SIZES.items():
        rows = [(f"Một mình\n{label}", lobby(w, 1, m)) for m, label in MOMENTS]
        rows += [(f"Tổ đội {n}\n{label}", lobby(w, n, m))
                 for n in (2, 4) for m, label in MOMENTS if m != "between"]
        sheet(out / f"1-lobby-{w}.jpg", f"Sảnh · {name}", three, rows, 900)
    sheet(out / "2-lobby-vi-es-667.jpg", "Sảnh · tiếng Việt và Tây Ban Nha (667×375)", three,
          [(f"{lang.upper()} {'một mình' if n == 1 else 'tổ đội 4'}\n{label}", lobby(667, n, m, lang))
           for lang in ("vi", "es") for n in (1, 4) for m, label in MOMENTS[:3]], 900)
    play = lambda lang, w: [shots / f"play-{lang}-{w}-{m}.png" for m in ("today", "before", "underway")]
    sheet(out / "3-play-picker.jpg", "Màn PLAY: bây giờ và mới",
          ["Bây giờ", "Mới · chưa bắt đầu", "Mới · đang chơi"],
          [("\n".join(SIZES[w].rsplit(" ", 1)), play("en", w)) for w in SIZES]
          + [("667×375\ntiếng Việt", play("vi", 667)), ("667×375\nTây Ban Nha", play("es", 667))], 900)
    signs(shots, out)
    frames = [shots / f"premiere-en-852x393-{t}.png" for t in
              ("0001", "02.5", "03.5", "0005", "05.5", "0007", "0008", "09.5", "0011")]
    sheet(out / "5-premiere-frames.jpg", "Phim mở màn: các khung chính (tiếng Anh)", ["", "", ""],
          [("", frames[i:i + 3]) for i in (0, 3, 6)], 900)


def signs(shots, out):
    """The two small signs, cropped to what matters."""
    crops = out / "crops"
    crops.mkdir(exist_ok=True)
    kept = {}
    for name, box in {
        "sign-lobby-en": (500, 60, 1500, 800), "sign-lobby-vi": (330, 60, 1030, 578),
        "sign-lobby-es": (330, 60, 1030, 578), "sign-results-en": (704, 0, 1704, 740),
        "sign-results-vi": (634, 60, 1334, 750), "sign-results-es": (634, 60, 1334, 750),
    }.items():
        kept[name] = crops / f"{name}.png"
        Image.open(shots / f"{name}.png").convert("RGB").crop(box).save(kept[name])
    sheet(out / "4-small-signs.jpg", "Hai dấu hiệu nhỏ, mỗi cái hiện một lần",
          ["Tiếng Anh (852×393)", "Tiếng Việt (667×375)", "Tây Ban Nha (667×375)"],
          [("Sảnh:\ntướng nghe\nnốt lạ", [kept[f"sign-lobby-{l}"] for l in ("en", "vi", "es")]),
           ("Kết quả\ntrận", [kept[f"sign-results-{l}"] for l in ("en", "vi", "es")])], 800)
    for path in kept.values():
        path.unlink()
    crops.rmdir()


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
