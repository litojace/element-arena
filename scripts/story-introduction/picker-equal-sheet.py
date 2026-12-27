"""PLAY's mode screen, today and with five equal cards (labels in Vietnamese):
    python3 picker-equal-sheet.py <today's shots> <new shots> <out folder>
"""
import sys
from pathlib import Path

from sheets import sheet


def main(today: Path, new: Path, out: Path):
    rows = [(label, [today / f"today-{w}-{lang}.png", new / f"pick-{w}-{lang}-stage.png"]) for label, w, lang in (
        ("iPhone nhỏ\n667×375\nTiếng Việt", 667, "vi"),
        ("iPhone nhỏ\n667×375\nTây Ban Nha", 667, "es"),
        ("iPhone\n852×393", 852, "vi"),
        ("iPad\n1024×768", 1024, "vi"),
        ("Máy tính\n1440×900", 1440, "vi"),
    )]
    sheet(out / "5-play-picker.jpg", "Màn CHƠI · năm thẻ bằng cỡ nhau", ["Bây giờ", "Mới"], rows, 1200)


if __name__ == "__main__":
    main(*map(Path, sys.argv[1:4]))
