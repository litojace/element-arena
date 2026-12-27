#!/usr/bin/env python3
"""
Lay out the 2.0 paintings' package, ready for ChatGPT: one folder per
painting in docs/pictures-2-0-paintings.md with prompt.txt (its style block
and its scene) and the pictures to attach, numbered: today's painting first,
then each creature's reference.

Usage: python3 scripts/loading-art/paintings-package.py <folder> [painting ...]
Needs Pillow (pip install pillow).
"""
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
PAGE = ROOT / "docs/pictures-2-0-paintings.md"
LOADING = ROOT / "apps/client/src/art/loading-art"
WELCOME = ROOT / "apps/client/public/assets/welcome"
# Each kind of painting: the page's sections with its style and its scenes.
KINDS = [
    ("Style block: loading scenes", "Loading scenes"),
    ("Style block: welcome pictures", "Welcome pictures"),
]
# Paintings whose pictures of today aren't a loading scene's.
TODAY = {
    "title-plaza-mischief": [WELCOME / "title-plaza-mischief.webp"],
    "signup-pair": [WELCOME / "signup-terradon-nap.webp", WELCOME / "signup-friends-reaction.webp"],
}
PAPER = "#e9edf0"  # the references' (references.ts)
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
    """JPEG, with its color at full size: every phone and ChatGPT opens it. A
    cutout stands on the references' plain paper."""
    picture = Image.open(source).convert("RGBA")
    paper = Image.new("RGBA", picture.size, PAPER)
    paper.alpha_composite(picture)
    paper.convert("RGB").save(target, quality=95, subsampling=0)


def lay_out(name: str, attach: str, prompt: str, out: Path) -> None:
    folder = out / name
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "prompt.txt").write_text(prompt, encoding="utf-8")
    today = TODAY.get(name, [LOADING / f"startup-art-{name}.webp"])
    creatures = attach.split(", ")
    pictures = [(f"today-{p.stem}", p) for p in today]
    pictures += [(c, REFERENCES / f"{c}.webp") for c in creatures]
    for n, (label, source) in enumerate(pictures, 1):
        save_jpeg(source, folder / f"{n}-{label}.jpg")
    print(f"{name}: {len(creatures)} references")


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    page = PAGE.read_text(encoding="utf-8")
    out, wanted = Path(sys.argv[1]), set(sys.argv[2:])
    paintings = [
        (name, attach, style_block(page, style) + words)
        for style, scenes in KINDS
        for name, attach, words in SCENE.findall(section(page, scenes))
    ]
    unknown = wanted - {name for name, _, _ in paintings}
    if unknown:
        raise SystemExit(f"{PAGE.name}: no painting {', '.join(sorted(unknown))}")
    chosen = [p for p in paintings if not wanted or p[0] in wanted]
    for name, attach, prompt in chosen:
        lay_out(name, attach, prompt, out)
    print(f"{len(chosen)} paintings")


if __name__ == "__main__":
    main()
