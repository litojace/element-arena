"""Paints a welcome picture from its plates (plates.ts), far to near: each
plate is lit as a round form, shades what is behind it, and gets a sticker's
bold outer line; the wall comes from Blender (wall.py) and is inked here.

    python scripts/welcome-art/paint.py <title|voltkit|terradon|friends> <work folder> <out.webp>

Colors are 0 to 1, light comes from the upper left. Needs numpy, opencv, pillow.
"""
import json
import sys
from dataclasses import dataclass
from itertools import groupby
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

LIGHT = np.array((-0.46, -0.62, 0.64))
INK = np.array((0.15, 0.075, 0.125))
SHADE = np.array((0.52, 0.36, 0.56))  # what a color is multiplied by in the dark
SOLID = 0.6  # a glow is fainter than this halved, and gets no line
EDGE = 3  # the outer line past the drawing, in picture pixels


@dataclass
class Layer:
    """A picture so far, or a plate: its color, and how much is there."""

    color: np.ndarray
    alpha: np.ndarray


def blur(a: np.ndarray, sigma: float) -> np.ndarray:
    return cv2.GaussianBlur(a.astype(np.float32), (0, 0), sigma)


def smooth(low: float, high: float, a: np.ndarray) -> np.ndarray:
    t = np.clip((a - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def moved(a: np.ndarray, dx: float, dy: float) -> np.ndarray:
    return cv2.warpAffine(a.astype(np.float32), np.float32([[1, 0, dx], [0, 1, dy]]), a.shape[::-1])


def grown(mask: np.ndarray, by: float) -> np.ndarray:
    """The shape and `by` pixels round it, smooth at its edge."""
    out = cv2.distanceTransform((mask < 0.5).astype(np.uint8), cv2.DIST_L2, 5)
    return np.clip(by - out + 0.5, 0, 1)


def read(file: Path) -> Layer:
    if not file.exists():
        raise SystemExit(f"{file} is missing: run plates.ts (and wall.py for the title) first")
    art = np.asarray(Image.open(file).convert("RGBA")).astype(np.float32) / 255
    return Layer(art[..., :3].copy(), art[..., 3].copy())


def over(under: Layer, top: Layer) -> Layer:
    rest = under.alpha * (1 - top.alpha)
    alpha = top.alpha + rest
    mixed = top.color * top.alpha[..., None] + under.color * rest[..., None]
    return Layer(mixed / np.maximum(alpha, 1e-4)[..., None], alpha)


def round_form(plate: Layer, scale: int) -> Layer:
    """The plate as a round form: a lit top, a shaded side, its ink left dark."""
    there = (plate.alpha > 0.3).astype(np.uint8)
    deep = cv2.distanceTransform(there, cv2.DIST_L2, 5)
    reach = np.clip(float(deep.max()) * 0.8, 10 * scale, 52 * scale)
    height = np.sqrt(np.clip(1 - (1 - np.minimum(deep / reach, 1)) ** 2, 0, 1)) * reach
    dy, dx = np.gradient(blur(height, max(2.0 * scale, reach * 0.11)))
    facing = (-dx * LIGHT[0] - dy * LIGHT[1] + LIGHT[2]) / np.sqrt(dx**2 + dy**2 + 1)
    dark = np.clip((0.44 - facing) / 0.95, 0, 1)[..., None]
    color = plate.color * (1 - 0.54 * dark * (1 - SHADE))
    paint = np.clip((color.mean(2) - 0.3) / 0.3, 0, 1)
    glow = np.clip((facing - 0.8) / 0.2, 0, 1) ** 1.5 * paint
    # Light comes back up from the wall along the shaded side.
    rim = (there - np.clip(moved(there, -3.2 * scale, -4 * scale), 0, 1)).clip(0, 1) * np.clip(deep / (2.6 * scale), 0, 1)
    color = 1 - (1 - color) * (1 - 0.16 * glow[..., None])
    color = 1 - (1 - color) * (1 - 0.2 * (blur(rim, 1.2 * scale) * paint)[..., None] * np.array((1.0, 0.86, 0.66)))
    return Layer(color, plate.alpha)


def shaded(under: Layer, top: np.ndarray, scale: int) -> Layer:
    """What is behind darkens where the plate before it keeps the light off."""
    fall = blur(moved(top, 4 * scale, 8 * scale), 6 * scale) * 0.62
    close = blur(top, 2.6 * scale) * 0.34
    dark = np.maximum(fall, close)[..., None]
    return Layer(under.color * (1 - dark * (1 - SHADE)), under.alpha)


def wall(work: Path, scale: int) -> Layer:
    """The Blender wall with a pen's lines: round every stone, thinner on its folds."""
    beauty, normal = read(work / "wall-beauty.png"), read(work / "wall-normal.png")
    ids = cv2.imread(str(work / "wall-ids.png"), cv2.IMREAD_UNCHANGED)[..., 0].astype(np.int32)
    seam = np.zeros(ids.shape, bool)
    seam[:, 1:] |= np.abs(np.diff(ids, axis=1)) > 200
    seam[1:] |= np.abs(np.diff(ids, axis=0)) > 200
    turn = blur(normal.color, 1.2 * scale)
    fold = sum(np.abs(np.gradient(turn[..., i], axis=a)) for i in range(3) for a in (0, 1))
    line = np.maximum(grown(seam, 0.95 * scale), 0.34 * smooth(0.035, 0.085, fold))
    # The pen presses unevenly.
    press = cv2.resize(np.random.default_rng(3).random((40, 60)).astype(np.float32), ids.shape[::-1], interpolation=cv2.INTER_CUBIC)
    line = np.clip(line * (0.8 + 0.3 * press), 0, 1)[..., None]
    gray = beauty.color.mean(2, keepdims=True)
    color = np.clip(gray + (beauty.color - gray) * 1.12, 0, 1)
    return Layer(color * (1 - line) + INK * line, beauty.alpha)


def painted(name: str, work: Path) -> Image.Image:
    folder = work / name
    if not (folder / "scene.json").exists():
        raise SystemExit(f"no plates in {folder}: run plates.ts {name} first")
    scene = json.loads((folder / "scene.json").read_text())
    scale, size = scene["scale"], (scene["width"], scene["height"])
    shape = (size[1] * scale, size[0] * scale)
    picture = Layer(np.zeros((*shape, 3), np.float32), np.zeros(shape, np.float32))
    # One body's plates ("pyranda-tail", "pyranda-head") share one outer line.
    for _, group in groupby(scene["plates"], lambda plate: plate["name"].split("-")[0]):
        group = list(group)
        arts = [wall(work, scale) if p["name"] == "wall" else read(folder / f"{p['name']}.png") for p in group]
        whole = np.max([art.alpha for art in arts], axis=0)
        if any(p.get("casts") for p in group):
            picture = shaded(picture, whole, scale)
        if group[0].get("edged") or group[0]["name"] == "wall":
            edge = grown(whole * SOLID, EDGE * scale)
            picture = over(picture, Layer(np.broadcast_to(INK, picture.color.shape), edge))
        for plate, art in zip(group, arts):
            if plate["light"] == "form":
                art = round_form(art, scale)
            if plate.get("casts") and plate is not group[0]:
                own = shaded(picture, art.alpha, scale)
                inside = whole[..., None]
                picture = Layer(picture.color * (1 - inside) + own.color * inside, picture.alpha)
            picture = over(picture, art)
    return finished(picture, size)


def finished(picture: Layer, size: tuple[int, int]) -> Image.Image:
    """Down to its size, with a printed paper's faint grain."""
    alpha = picture.alpha[..., None]
    small = cv2.resize(np.dstack([picture.color * alpha, alpha]), size, interpolation=cv2.INTER_AREA)
    alpha = small[..., 3:]
    color = small[..., :3] / np.maximum(alpha, 1e-4)
    gray = color.mean(2, keepdims=True)
    color = gray + (color - gray) * 1.1
    grain = blur(np.random.default_rng(7).normal(size=size[::-1]), 0.7)[..., None]
    color = np.clip(color * (1 + 0.026 * grain), 0, 1)
    pixels = np.dstack([color * (alpha > 0), alpha])
    return Image.fromarray((pixels * 255).round().astype(np.uint8), "RGBA")


def main() -> None:
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    name, work, out = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3])
    painted(name, work).save(out, quality=88, alpha_quality=95, method=6)
    print(out)


if __name__ == "__main__":
    main()
