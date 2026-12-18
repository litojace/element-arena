"""Fawnfare's design pictures, from the PNGs make-all.sh wrote, into
docs/story/fawnfare/ as WebP (the story mocks' format).

    python3 scripts/story/fawnfare/to-webp.py <pngDir>
"""

import sys
from pathlib import Path

from PIL import Image

SRC = Path(sys.argv[1] if len(sys.argv) > 1 else "fawnfare-shots")
DOCS = Path(__file__).resolve().parents[3] / "docs" / "story" / "fawnfare"
OPTIONS = [("A", "birchling"), ("B", "fernfawn"), ("C", "chime")]

KEEP = ["board-0-compare", "lineup-down", "lineup-left", "lineup-up"]
for letter, name in OPTIONS:
    KEEP += [
        f"board-{letter}-{name}",
        f"{letter}-{name}",
        f"{letter}-{name}-faces",
        f"comic-{name}-frame1",
        f"comic-{name}-frame2",
        f"comic-{name}-frame3",
        f"court-{name}",
        f"court-{name}-zoom",
        f"plaza-{name}",
        f"plaza-{name}-zoom",
        f"comic-{name}-en",
        f"comic-{name}-vi",
    ]


def convert(src: Path, dst: Path) -> None:
    if not src.exists():
        raise SystemExit(f"to-webp: missing {src}; run make-all.sh first")
    dst.parent.mkdir(parents=True, exist_ok=True)
    Image.open(src).convert("RGB").save(dst, "WEBP", quality=88, method=6)
    print(f"{dst.relative_to(DOCS.parents[2])}  {dst.stat().st_size // 1024} KB")


for name in KEEP:
    convert(SRC / f"{name}.png", DOCS / f"{name}.webp")
for png in sorted((SRC / "zoom").glob("*.png")):
    convert(png, DOCS / "zoom" / f"{png.stem}.webp")
