"""The night card, plain and with its champion (labels in Vietnamese):
    python3 night-card-sheet.py <shots folder> <out folder>
"""
import sys
from pathlib import Path

from sheets import sheet

STATES = [("before", "Chưa chơi"), ("stage", "Đang chơi"), ("next", "Mở\nchương mới")]


def main(root: Path, out: Path):
    kinds = [(w, k) for w in (667, 852) for k in ("plain", "champion")]
    names = [f"{'C' if k == 'plain' else 'C + tướng'} · {w}" for w, k in kinds]
    shots = lambda s, end: [root / f"nc-{w}-vi-{s}-1-{k}{end}.png" for w, k in kinds]
    rows = [(f"{label}\nphóng to 4 lần", shots(s, "-crop")) for s, label in STATES]
    rows += [(f"{label}\ncỡ thật", shots(s, "")) for s, label in STATES]
    sheet(out / "6-card-c-lamps.jpg", "Thẻ C với bóng đèn mới · bên cạnh là bản có tướng", names, rows, 852)


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
