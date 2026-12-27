"""The owner's sheet for the story card at the star's size (labels in
Vietnamese): python3 small-card-sheet.py <shots folder> <out folder>
"""
import sys
from pathlib import Path

from PIL import Image

from sheets import SIZES, sheet

COLUMNS = ["Bây giờ", "Mới · chưa bắt đầu", "Mới · đang chơi"]


def shots(root, lang, w, n):
    return [root / f"{lang}-{w}-{n}-{k}.png" for k in ("today", "side-before", "side-underway")]


def closeup(root, out, lang, w):
    """The two cards together, 4 times their size on the screen."""
    x, y, side = {667: (547, 52, 116), 1440: (1304, 72, 136)}[w]
    paths = []
    for k in ("today", "side-before", "side-underway"):
        crop = Image.open(root / f"{lang}-{w}-1-{k}.png").convert("RGB")
        crop = crop.crop((2 * x, 2 * y, 2 * (x + side), 2 * (y + round(side * 1.22))))
        path = out / f"crop-{lang}-{w}-{k}.png"
        crop.resize((crop.width * 2, crop.height * 2), Image.NEAREST).save(path)
        paths.append(path)
    return paths


def main(root: Path, out: Path):
    out.mkdir(parents=True, exist_ok=True)
    rows = [(f"{'Một mình' if n == 1 else 'Tổ đội 4'}\n" + "\n".join(name.rsplit(" ", 1)), shots(root, "en", w, n))
            for w, name in SIZES.items() for n in (1, 4)]
    rows += [(f"{name}\n{'một mình' if n == 1 else 'tổ đội 4'}\n667×375", shots(root, lang, 667, n))
             for lang, name in (("vi", "Tiếng Việt"), ("es", "Tây Ban Nha")) for n in (1, 4)]
    sheet(out / "7-story-card.jpg", "Thẻ cốt truyện bằng cỡ thẻ ngôi sao", COLUMNS, rows, 900)
    crops = [(label, closeup(root, out, lang, w)) for label, lang, w in (
        ("iPhone nhỏ", "en", 667), ("Tiếng Việt", "vi", 667), ("Tây Ban Nha", "es", 667), ("Máy tính", "en", 1440))]
    sheet(out / "6-story-card-closeup.jpg", "Hai thẻ cạnh nhau, phóng to 4 lần", COLUMNS, crops, 544)
    for _, paths in crops:
        for path in paths:
            path.unlink()


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
