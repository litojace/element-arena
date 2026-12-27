"""The owner's sheets for the story card's directions (labels in Vietnamese):
    python3 card-directions-sheets.py <shots folder> <out folder>
The shots come from card-directions.spec.ts.
"""
import sys
from pathlib import Path

from PIL import Image

from sheets import sheet

DIRS = ["now", "a", "b", "c", "d", "cx1.3"]
NAMES = ["Bây giờ", "A · Tranh cảnh", "B · Cuốn truyện", "C · Đêm 7 ngọn đèn", "D · Huy hiệu", "C lớn hơn 1,3 lần"]
STATES = [("before", "Chưa chơi"), ("stage", "Đang chơi"), ("next", "Mở\nchương mới")]


def main(root: Path, out: Path):
    out.mkdir(parents=True, exist_ok=True)
    shot = lambda w, lang, state, n, d, end="": root / f"cd-{w}-{lang}-{state}-{n}-{d}{end}.png"
    row = lambda *a, end="": [shot(*a, d, end) for d in DIRS]
    sheet(out / "1-lobby-852.jpg", "Thẻ cốt truyện trong Sảnh thật · iPhone 852×393 · chơi một mình", NAMES,
          [(label, row(852, "vi", s, 1)) for s, label in STATES[:2]], 852)
    crops = []
    for s, label in STATES:
        paths = []
        for path in row(852, "vi", s, 1, end="-crop"):
            im = Image.open(path)
            assert im.width == 4 * round(im.width / 4), path
            paths.append(path)
        crops.append((label, paths))
    sheet(out / "2-closeup-4x.jpg", "Phóng to 4 lần · đủ ba trạng thái", NAMES, crops, Image.open(crops[0][1][0]).width)
    sheet(out / "3-other-screens.jpg", "Màn hình khác, ngôn ngữ khác, tổ đội 4", NAMES, [
        ("iPhone nhỏ\n667×375\nTiếng Việt\nchưa chơi", row(667, "vi", "before", 1)),
        ("iPhone nhỏ\n667×375\nTiếng Việt\nđang chơi", row(667, "vi", "stage", 1)),
        ("iPhone nhỏ\n667×375\nTây Ban Nha\nchưa chơi", row(667, "es", "before", 1)),
        ("iPhone nhỏ\n667×375\nTây Ban Nha\nđang chơi", row(667, "es", "stage", 1)),
        ("Tổ đội 4\n667×375", row(667, "vi", "stage", 4)),
        ("Tổ đội 4\n852×393", row(852, "vi", "stage", 4)),
        ("iPad\n1024×768", row(1024, "vi", "stage", 1)),
    ], 852)


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
