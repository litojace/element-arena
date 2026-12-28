#!/usr/bin/env python3
"""
Paint Prismell's raid splash: the mirror ball from the game's own rig, in the
Sun Atrium of the first painting and in its light. All four cuts.

Usage (from the repo root, the visual harness up on VISUAL_PORT):
  npx tsx scripts/boss-redesign/cutout.ts <folder>/side.png prismatail disco
  git show 363892335:apps/client/src/art/raid-splash/prismatail.webp > <folder>/first.webp
  git show 363892335:apps/client/src/art/raid-splash/prismatail-lower.webp > <folder>/first-lower.webp
  python3 scripts/prismell-art/splash.py <folder>

Always from the first painting (as of 363892335), never from this one's own
output. Needs numpy, Pillow and opencv-python-headless.
"""
import subprocess
import sys
from pathlib import Path
from typing import NamedTuple

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "avatar-art"))

from brush import grid, lay, lighten  # noqa: E402
from atrium import FLOOR, emptied  # noqa: E402
from ball import Light, beam, glinting, lit, mirrored, placed, shaded, spotted, star  # noqa: E402

ART = HERE.parents[1] / "apps/client/src/art/raid-splash"
CUTS = HERE.parents[1] / "docs/ui-remodel/tools/boss-art.py"


class Stand(NamedTuple):
    """Where it stands: its size, the cutout's top left corner, all of it."""

    scale: float
    left: float
    top: float
    box: tuple[int, int, int, int]


WIDE = Stand(1.16, 430, 26, (440, 26, 1090, 778))
# On a card the stars and the lock's label lie over the top: it stands clear.
CARD = Stand(0.93, 509, 222, (440, 0, 1090, 975))
SUN = Light(
    sun=(0.80, 0.60), warm=(1.0, 0.91, 0.71), rim=0.8,
    floor=(0.93, 0.80, 0.77), line=(0.59, 0.37, 0.63), line_share=0.25,
)
MIRROR = (214, 228)  # the left mirror's bright spot
LOWERED = 44  # the raid hall's cut lies this much lower
JOIN = (12, 24)  # its own top runs into the painting between these rows
FACE = 900
SPOTS = 126  # squares of light at the scale of 1


def painted(folder: Path, room: np.ndarray, at: Stand) -> np.ndarray:
    """The ball in the room, in the room's light."""
    x, y = grid(room.shape[:2])
    it = placed(folder, "side", room.shape[:2], at.scale, at.left, at.top)
    bx, by, br = it.ball
    # The room behind steps back a little, in the sun's haze.
    haze = np.clip(1 - np.hypot(x - 760, (y - 330) * 1.2) / 560, 0, 1) * (y < 640)
    picture = lighten(room, (1.0, 0.89, 0.75), 0.16 * haze)
    picture = spotted(picture, it.ball, round(SPOTS * at.scale**2), FLOOR, seed=7)
    picture = shaded(mirrored(picture, it), it, at.scale)
    strike = (bx - br * 0.93, by - br * 0.30)
    picture = beam(picture, MIRROR, strike, (1.0, 0.84, 0.55), 0.75)
    picture = beam(picture, MIRROR, strike, (1.0, 0.98, 0.91), 0.95, widths=(6, 8))
    ring = np.hypot(x - bx, y - by) / br
    picture = lighten(picture, (0.84, 0.91, 1.0), np.clip(1 - np.abs(ring - 1.03) / 0.2, 0, 1) ** 2 * 0.3)
    body = lit(it, SUN)
    glow = np.clip(1 - np.hypot(x - strike[0] - 16, y - strike[1]) / 90, 0, 1) ** 2
    picture = lay(picture, lighten(body, (1.0, 0.93, 0.78), glow * 0.8), it.mask)
    picture = glinting(star(picture, *strike, 96, 1), it.ball, "side")
    # A breath of the sun over all.
    sun = np.clip(1 - np.hypot(x - 1390, y - 150) / 620, 0, 1)
    return lighten(picture, (1.0, 0.89, 0.67), 0.2 * sun).clip(0, 1)


def lowered(folder: Path, picture: Image.Image) -> Image.Image:
    """The raid hall's cut: the painting lower down, under the first one's top."""
    lower = np.asarray(Image.open(folder / "first-lower.webp").convert("RGB")).astype(np.float32)
    new = np.asarray(picture).astype(np.float32)
    share = np.clip((np.arange(len(new)) - JOIN[0]) / (JOIN[1] - JOIN[0]), 0, 1)[:, None, None]
    out = lower.copy()
    out[LOWERED:] = (lower[LOWERED:] * (1 - share[:-LOWERED]) + new[:-LOWERED] * share[:-LOWERED])
    return Image.fromarray(out.round().astype(np.uint8))


def cut(file: Path, at: Stand) -> None:
    """boss-art.py: the wide picture, its thumbnail and its card."""
    asked = [CUTS, "prismatail", file, *at.box, 1.05, FACE]
    subprocess.run([sys.executable, *map(str, asked)], check=True, cwd=HERE.parents[1])


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    folder = Path(sys.argv[1])
    first = np.asarray(Image.open(folder / "first.webp").convert("RGB"))
    room = emptied(first).astype(np.float32) / 255
    pictures = {}
    for name, at in (("card", CARD), ("wide", WIDE)):
        picture = Image.fromarray((painted(folder, room, at) * 255).round().astype(np.uint8))
        picture.save(folder / f"splash-{name}.png")
        pictures[name] = picture
    # The tool writes every cut each time: the card's is kept from the first.
    portrait = ART / "prismatail-portrait.webp"
    cut(folder / "splash-card.png", CARD)
    card = portrait.read_bytes()
    cut(folder / "splash-wide.png", WIDE)
    portrait.write_bytes(card)
    lowered(folder, pictures["wide"]).save(ART / "prismatail-lower.webp", quality=82, method=6)


if __name__ == "__main__":
    main()
