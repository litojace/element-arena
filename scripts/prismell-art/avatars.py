#!/usr/bin/env python3
"""
Paint Prismell's three library avatars from the game's own rig: 023 soft,
049 bold and facing us, 075 on a pastel sky, framed as the first ones were.

Usage (from the repo root, the visual harness up on VISUAL_PORT):
  npx tsx scripts/boss-redesign/cutout.ts <folder>/side.png prismatail disco
  npx tsx scripts/boss-redesign/cutout.ts <folder>/front-body.png prismatail disco '{"angle":1.5708}' '^(neck|body|shell|heart)'
  npx tsx scripts/boss-redesign/cutout.ts <folder>/front-head.png prismatail disco '{"angle":1.5708}' '^(head|stalk|sunglasses|mouth|eye)'
  python3 scripts/prismell-art/avatars.py <folder> <out> [<avatar number> ...]
  python3 scripts/import-avatars.py <out>

Needs numpy, Pillow and opencv-python-headless.
"""
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "avatar-art"))

from brush import SIZE, blur, clouds, disc, grid, lay, lighten  # noqa: E402
from ball import Figure, Light, glinting, lit, placed, spotted, star  # noqa: E402

SHAPE = (SIZE, SIZE)
SOFT = Light(
    sun=(0.7, 0.7), warm=(1.0, 0.94, 1.0), rim=0.9,
    floor=(0.86, 0.80, 0.98), line=(0.55, 0.42, 0.78), line_share=0.7,
)
BOLD = Light(
    sun=(0.6, 0.8), warm=(1.0, 1.0, 1.0), rim=0.7,
    floor=(0.88, 0.80, 0.98), line=(0.25, 0.13, 0.42), line_share=0.1,
)
PASTEL = Light(
    sun=(0.7, 0.7), warm=(1.0, 0.94, 0.74), rim=0.95,
    floor=(1.0, 0.86, 0.88), line=(0.62, 0.38, 0.44), line_share=0.6,
)


def blended(stops, where: np.ndarray) -> np.ndarray:
    """Colors one after another along `where` (0 to 1)."""
    at = np.linspace(0, 1, len(stops))
    return np.dstack([np.interp(where, at, [c[i] for c in stops]) for i in range(3)])


def dusk() -> np.ndarray:
    """A soft violet dance floor, its lamps far out of focus."""
    x, y = grid(SHAPE)
    picture = blended([(0.74, 0.70, 0.98), (0.56, 0.48, 0.88), (0.40, 0.31, 0.73)], (y + 0.25 * x) / (1.25 * SIZE) + clouds(23, 5, 40) * 0.03)
    lamps = [(120, 150, 62, (1.0, 0.72, 0.88)), (660, 300, 74, (0.62, 0.84, 1.0)), (90, 430, 50, (0.70, 0.95, 0.90)), (690, 560, 58, (1.0, 0.82, 0.62)), (330, 70, 44, (0.86, 0.80, 1.0))]
    for lx, ly, r, color in lamps:
        picture = lighten(picture, color, disc(SHAPE, (lx, ly, r), 10) * 0.32)
    return picture


def rays() -> np.ndarray:
    """Bold light beams out of the ball."""
    x, y = grid(SHAPE)
    way = np.arctan2(y - 360, x - 384)
    band = np.clip(np.sin(way * 8) * 6 + 0.5, 0, 1)
    far = np.clip(np.hypot(x - 384, y - 360) / 520, 0, 1)
    dark = blended([(0.62, 0.45, 0.95), (0.40, 0.25, 0.78)], far)
    return lay(dark, blended([(0.80, 0.72, 1.0), (0.55, 0.42, 0.92)], far), band)


def rainbow() -> np.ndarray:
    """A pastel sky, pink to yellow to blue, with small stars."""
    x, y = grid(SHAPE)
    along = (x + 0.45 * y) / (1.45 * SIZE) + clouds(75, 4, 60) * 0.05
    picture = blended([(1.0, 0.74, 0.86), (1.0, 0.86, 0.72), (1.0, 0.95, 0.70), (0.78, 0.94, 0.86), (0.72, 0.84, 1.0), (0.88, 0.78, 1.0)], along)
    for sx, sy, r in ((108, 236, 34), (270, 92, 46), (690, 330, 34), (668, 520, 24), (70, 520, 22)):
        picture = star(picture, sx, sy, r, 1)
    return picture


@dataclass(frozen=True)
class Part:
    """A cutout and where it goes (ball.py, placed)."""

    view: str
    scale: float
    left: float
    top: float
    lean: float = 0
    stalks: float = 1


@dataclass(frozen=True)
class Avatar:
    scene: Callable[[], np.ndarray]
    light: Light
    parts: tuple[Part, ...]  # back to front, the ball in the first
    spots: int = 0


AVATARS = {
    23: Avatar(dusk, SOFT, (Part("side", 1.05, 66, 118, lean=13),), 40),
    49: Avatar(rays, BOLD, (Part("front-body", 1.86, 14, 66), Part("front-head", 1.66, 54, 48, stalks=0.36))),
    75: Avatar(rainbow, PASTEL, (Part("side", 0.98, 80, 98, lean=9),), 40),
}


def over(picture: np.ndarray, it: Figure, light: Light) -> np.ndarray:
    """One part laid on the picture, shading what is behind it."""
    fall = blur(np.roll(it.mask, (14, -4), (0, 1)), 14)
    picture = lay(picture, picture * (0.50, 0.36, 0.66), 0.55 * fall)
    return lay(picture, lit(it, light), it.mask)


def paint(number: int, cutouts: Path) -> Image.Image:
    avatar = AVATARS[number]
    figures = [
        placed(cutouts, p.view, SHAPE, p.scale, p.left, p.top, p.lean, p.stalks)
        for p in avatar.parts
    ]
    first, *rest = figures
    picture = avatar.scene()
    picture = spotted(picture, first.ball, avatar.spots, SIZE, seed=number, far=2.2, size=1.4)
    picture = lighten(picture, avatar.light.warm, 0.38 * blur(first.mask, 30))
    picture = glinting(lay(picture, lit(first, avatar.light), first.mask), first.ball, avatar.parts[0].view)
    for figure in rest:
        picture = over(picture, figure, avatar.light)
    circle = disc(SHAPE, (SIZE / 2 - 0.5, SIZE / 2 - 0.5, SIZE / 2 - 1), 1.5)
    return Image.fromarray((np.dstack([picture.clip(0, 1), circle]) * 255).round().astype(np.uint8), "RGBA")


def main() -> None:
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    cutouts, out = Path(sys.argv[1]), Path(sys.argv[2])
    numbers = [int(n) for n in sys.argv[3:]] or list(AVATARS)
    unknown = [n for n in numbers if n not in AVATARS]
    if unknown:
        raise SystemExit(f"no Prismell in avatar {unknown}: {list(AVATARS)}")
    out.mkdir(parents=True, exist_ok=True)
    for n in numbers:
        file = out / f"ea-avatar-{n:03d}.png"
        paint(n, cutouts).save(file)
        print(file)


if __name__ == "__main__":
    main()
