#!/usr/bin/env python3
"""
Lay out the 2.0 paintings' package, ready for ChatGPT: one folder per
painting in docs/pictures-2-0-paintings.md with prompt.txt (its style block
and its scene) and the pictures to attach, numbered: today's painting first,
then each creature's reference.

Usage: python3 scripts/loading-art/paintings-package.py <folder>
Needs Pillow (pip install pillow).
"""
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PAGE = ROOT / "docs/pictures-2-0-paintings.md"
ART = ROOT / "apps/client/src/art/loading-art"
STYLE = "Style block: loading scenes"
SCENES = "Loading scenes"
REFERENCES = ROOT / "docs/loading-art-references"
SCENE = re.compile(r"^### (\S+)\n\nAttach: ([^\n]+)\n\n```text\n(.+?)```", re.M | re.S)


def section(page: str, heading: str) -> str:
    found = re.search(rf"^## {re.escape(heading)}\n(.+?)(?=^## |\Z)", page, re.M | re.S)
    if not found:
        raise SystemExit(f'{PAGE.name}: no section "{heading}"')
    return found.group(1)


def style_block(page: str, heading: str) -> str:
    found = re.search(r"```text\n(.+?)```", section(page, heading), re.S)
    if not found:
        raise SystemExit(f'{PAGE.name}: no text block under "{heading}"')
    return found.group(1)


def save_jpeg(source: Path, target: Path) -> None:
    """JPEG, with its color at full size: every phone and ChatGPT opens it."""
    Image.open(source).convert("RGB").save(target, quality=95, subsampling=0)


def lay_out(page: str, out: Path) -> int:
    style = style_block(page, STYLE)
    scenes = SCENE.findall(section(page, SCENES))
    for name, attach, words in scenes:
        folder = out / name
        folder.mkdir(parents=True, exist_ok=True)
        (folder / "prompt.txt").write_text(style + words, encoding="utf-8")
        painting = ART / f"startup-art-{name}.webp"
        save_jpeg(painting, folder / "1-painting-today.jpg")
        for n, creature in enumerate(attach.split(", "), 2):
            source = REFERENCES / f"{creature}.webp"
            save_jpeg(source, folder / f"{n}-{creature}.jpg")
        print(f"{name}: {len(attach.split(', '))} references")
    return len(scenes)


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    page = PAGE.read_text(encoding="utf-8")
    total = lay_out(page, Path(sys.argv[1]))
    print(f"{total} paintings")


if __name__ == "__main__":
    main()
