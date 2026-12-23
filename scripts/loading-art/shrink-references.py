#!/usr/bin/env python3
"""
Make the paintings' reference pictures light enough to commit: each PNG that
references.ts wrote becomes a WebP of the same size and colors, and the PNG
goes. (256-color PNGs were as light but dulled the reds and violets.)

Usage: python3 scripts/loading-art/shrink-references.py [folder ...]
       (default: docs/loading-art-references and docs/raid-splash-references)
Needs Pillow (pip install pillow).
"""
import sys
from pathlib import Path

from PIL import Image

DOCS = Path(__file__).resolve().parents[2] / "docs"
DEFAULT = [DOCS / "loading-art-references", DOCS / "raid-splash-references"]
QUALITY = 92


def shrink(png: Path) -> None:
    webp = png.with_suffix(".webp")
    Image.open(png).convert("RGB").save(webp, quality=QUALITY, method=6)
    print(f"{webp.name}: {webp.stat().st_size // 1024} KB")
    png.unlink()


def main() -> None:
    folders = [Path(a) for a in sys.argv[1:]] or DEFAULT
    files = [p for folder in folders for p in sorted(folder.glob("*.png"))]
    if not files:
        raise SystemExit(f"no PNG pictures in {', '.join(map(str, folders))}")
    for path in files:
        shrink(path)


if __name__ == "__main__":
    main()
