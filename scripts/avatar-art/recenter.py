#!/usr/bin/env python3
"""Library avatars whose disc is small or off center, made to fill their file.

The third set (ea-avatar-053 to 077) was cut a little small and to one side,
so a thin, uneven gap showed inside the player's ring and frame. This finds
each disc's own circle, then moves and enlarges it to the circle the other
sets fill. The painting is not touched otherwise, and a disc that already
fills its file is left as it is.

Usage: python3 scripts/avatar-art/recenter.py [--check] <number> ...

--check only reports each disc. Needs Pillow 11+ and NumPy.
"""
import io
import sys
from pathlib import Path

import numpy as np
from PIL import Image

AVATARS = Path(__file__).resolve().parents[2] / "apps/client/public/assets/avatars"
SIZE = 256
MAX_BYTES = 20 * 1024  # as scripts/import-avatars.py
MIDDLE = (SIZE - 1) / 2
RADIUS = 127.5  # the disc the first two sets have
# A disc this close to the full circle everywhere is left alone, as the first
# two sets are.
NEAR = 3.5
# Cut this far inside the old edge, where its soft rim is still full color.
INSIDE = 1.2
SMOOTH = 4  # the new edge is drawn this many times larger, then made small


def edge(alpha: np.ndarray, x: float, y: float) -> np.ndarray:
    """The disc's edge points in 720 directions from (x, y): half see-through."""
    points = []
    reach = np.arange(0, SIZE, 0.25)
    for turn in np.linspace(0, 2 * np.pi, 720, endpoint=False):
        px, py = x + reach * np.cos(turn), y + reach * np.sin(turn)
        in_file = (px >= 0) & (px <= SIZE - 1) & (py >= 0) & (py <= SIZE - 1)
        solid = alpha[py[in_file].round().astype(int), px[in_file].round().astype(int)] > 127
        last = np.flatnonzero(solid)[-1]
        points.append((px[last], py[last]))
    return np.array(points)


def disc(alpha: np.ndarray) -> tuple[float, float, float]:
    """The largest circle that stays on the painting: its center and radius."""
    points = edge(alpha, MIDDLE, MIDDLE)
    system = np.column_stack([2 * points, np.ones(len(points))])
    x, y, _ = np.linalg.lstsq(system, (points**2).sum(1), rcond=None)[0]
    return x, y, float(np.hypot(points[:, 0] - x, points[:, 1] - y).min())


def filled(picture: Image.Image, x: float, y: float, radius: float) -> Image.Image:
    """The disc moved to the middle and enlarged to RADIUS, with a clean edge."""
    half = SIZE / 2 * radius / RADIUS
    box = (x + 0.5 - half, y + 0.5 - half, x + 0.5 + half, y + 0.5 + half)
    # A file's own edge can cut the box by a hair: the last row is drawn on.
    room = 8
    wide = Image.fromarray(np.pad(np.asarray(picture.convert("RGB")), ((room, room), (room, room), (0, 0)), "edge"))
    art = wide.resize((SIZE, SIZE), Image.LANCZOS, box=tuple(side + room for side in box))
    grid = (np.arange(SIZE * SMOOTH) + 0.5) / SMOOTH - SIZE / 2
    round_mask = (np.hypot(grid[None, :], grid[:, None]) <= RADIUS).astype(np.uint8) * 255
    art.putalpha(Image.fromarray(round_mask).resize((SIZE, SIZE), Image.BOX))
    return art


def webp(picture: Image.Image) -> bytes:
    for quality in range(92, 40, -4):
        file = io.BytesIO()
        picture.save(file, "WEBP", quality=quality, method=6)
        if file.tell() <= MAX_BYTES:
            return file.getvalue()
    raise SystemExit(f"recenter.py: could not make it {MAX_BYTES} bytes or less")


def main() -> None:
    check = "--check" in sys.argv
    numbers = [int(a) for a in sys.argv[1:] if a != "--check"]
    if not numbers:
        raise SystemExit(__doc__)
    for number in numbers:
        path = AVATARS / f"ea-avatar-{number:03}.webp"
        picture = Image.open(path).convert("RGBA")
        x, y, radius = disc(np.asarray(picture)[..., 3])
        off = float(np.hypot(x - MIDDLE, y - MIDDLE))
        gap = RADIUS - radius + off
        print(f"{path.stem}: radius {radius:.1f}, {off:.1f} off center, gap up to {gap:.1f}")
        if check or gap <= NEAR:
            continue
        data = webp(filled(picture, x, y, radius - INSIDE))
        path.write_bytes(data)
        print(f"  filled, {len(data) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
