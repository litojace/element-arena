#!/usr/bin/env python3
"""
Paint library avatars from the game's own drawings: a champion cut out by
scripts/avatar-art/cut.ts, lit and set on the avatar's background. For the
avatars whose painting no longer matches a redrawn champion.

Usage: python3 scripts/avatar-art/paint.py <cutouts> <out> [<avatar number> ...]
Then:  python3 scripts/import-avatars.py <out> --check

Every avatar is a row of AVATARS; places are in pixels of its cutout or, for
the background, of the 768 px picture. Needs numpy, Pillow and
opencv-python-headless.
"""
import sys
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

SIZE = 768
LIGHT = np.array((-0.53, -0.85))  # from the upper left, like the library's
Color = tuple[float, float, float]
Spot = tuple[float, float, float]  # x, y, radius


@dataclass(frozen=True)
class Body:
    """What painting one champion needs to know of its cutout."""

    ink: Color  # its outline's color
    shade: Color  # what a turned-away side is multiplied by
    chin: tuple[float, float, float, float]  # the head's lower edge: x, y, half width, rise


@dataclass(frozen=True)
class Avatar:
    champion: str
    middle: Color  # the background, in the middle and at the edge
    edge: Color
    scale: float  # picture pixels per cutout pixel
    top: float  # where the cutout's top edge goes
    tilt: float = 0  # degrees, to the viewer's left
    outline: int = 0  # extra outline: the anime sets' bold line
    shading: float = 0.4
    mood: str = ""  # the cutout's mood, if not the champion's own face
    smile: Spot | None = None  # an open mouth here, in the cutout
    gem: Spot | None = None  # shine for the jewel here
    flakes: tuple[Spot, ...] = ()
    sparkles: tuple[Spot, ...] = ()
    water: float | None = None  # the water's height, with fruit adrift
    fruit: tuple[Spot, ...] = ()


BODIES = {
    "cindrake": Body(
        ink=(0.33, 0.12, 0.08), shade=(0.90, 0.58, 0.50), chin=(201, 437, 150, 40)
    ),
    "glacelle": Body(
        ink=(0.07, 0.20, 0.42),
        shade=(0.66, 0.78, 0.96),
        chin=(190, 361, 152, 52),
    ),
    "sunbara": Body(
        ink=(0.33, 0.16, 0.07), shade=(0.92, 0.70, 0.56), chin=(188, 430, 150, 40)
    ),
}
FLAKES = ((74, 400, 30), (694, 372, 30))
AVATARS = {
    11: Avatar(
        "glacelle", (0.58, 0.76, 0.98), (0.27, 0.47, 0.84), 1.45, 52, flakes=FLAKES,
        shading=0.55, gem=(190, 432, 30),
    ),
    37: Avatar(
        "glacelle", (0.50, 0.78, 1.0), (0.14, 0.42, 0.86), 1.45, 52, flakes=FLAKES,
        outline=4, smile=(190, 313, 25), gem=(190, 432, 30),
    ),
    13: Avatar(
        "sunbara", (0.99, 0.88, 0.78), (0.88, 0.62, 0.56), 1.62, -26, tilt=4, shading=0.55,
    ),
    39: Avatar(
        "sunbara", (1.0, 0.87, 0.68), (0.98, 0.66, 0.45), 1.55, -4, tilt=-8, outline=4,
        mood="happy",
    ),
    54: Avatar(
        "cindrake", (0.84, 0.25, 0.09), (0.46, 0.03, 0.08), 1.5, 22, outline=2,
        mood="focus",
    ),
    65: Avatar(
        "sunbara", (1.0, 0.86, 0.36), (0.93, 0.60, 0.06), 1.42, 6, tilt=5, outline=2,
        water=648, sparkles=((150, 300, 20), (650, 380, 18), (585, 130, 14)),
        fruit=((150, 636, 36), (352, 706, 44), (622, 640, 38)),
    ),
}


def blur(a: np.ndarray, sigma: float) -> np.ndarray:
    return cv2.GaussianBlur(a.astype(np.float32), (0, 0), sigma)


def lay(picture: np.ndarray, color, mask: np.ndarray) -> np.ndarray:
    return picture * (1 - mask[..., None]) + np.asarray(color) * mask[..., None]


def grid(shape: tuple[int, int]) -> tuple[np.ndarray, np.ndarray]:
    y, x = np.mgrid[: shape[0], : shape[1]]
    return x.astype(np.float32), y.astype(np.float32)


def disc(shape: tuple[int, int], spot: Spot, soft: float = 1.0) -> np.ndarray:
    x, y = grid(shape)
    return np.clip((spot[2] - np.hypot(x - spot[0], y - spot[1])) / soft + 0.5, 0, 1)


def filled(shape: tuple[int, int], points: np.ndarray) -> np.ndarray:
    """A smooth-edged shape, drawn at four times its size."""
    big = np.zeros((shape[0] * 4, shape[1] * 4), np.uint8)
    cv2.fillPoly(big, [np.round(points * 4).astype(np.int32)], 255)
    return cv2.resize(big, shape[::-1], interpolation=cv2.INTER_AREA) / 255


def background(avatar: Avatar) -> np.ndarray:
    x, y = grid((SIZE, SIZE))
    far = np.clip(np.hypot(x / SIZE - 0.5, y / SIZE - 0.42) / 0.62, 0, 1)[..., None]
    base = np.array(avatar.middle) * (1 - far) + np.array(avatar.edge) * far
    noise = np.random.default_rng(4).normal(size=(6, 6)).astype(np.float32)
    cloud = blur(cv2.resize(noise, (SIZE, SIZE), interpolation=cv2.INTER_CUBIC), 30)
    return np.clip(base + 0.03 * cloud[..., None], 0, 1)


def cutout(path: Path) -> tuple[np.ndarray, np.ndarray]:
    """The champion alone: color and alpha, without the glow round it."""
    art = np.asarray(Image.open(path).convert("RGBA")).astype(np.float32) / 255
    alpha = art[..., 3]
    # A glow is never more than half there; a see-through fin is more.
    solid = (alpha > 0.55).astype(np.uint8)
    _, labels, stats, _ = cv2.connectedComponentsWithStats(solid)
    main = (labels == 1 + np.argmax(stats[1:, 4])).astype(np.uint8)
    inner = cv2.erode(main, np.ones((5, 5), np.uint8)) > 0
    near = cv2.dilate(main, np.ones((5, 5), np.uint8)) > 0
    # The rim's soft pixels fade from the glow's strength, not from nothing.
    rim = np.clip((alpha - 0.5) * 2, 0, 1)
    return art[..., :3], np.where(inner, alpha, np.where(near, rim, 0))


def open_smile(color: np.ndarray, spot: Spot, ink: Color) -> np.ndarray:
    """A happy open mouth over the closed one, in the anime sets' way."""
    cx, cy, r = spot
    x, y = grid(color.shape[:2])
    far = np.hypot((x - cx) / (r * 1.45), (y - cy) / (r * 0.95))
    patch = np.clip((1 - far) * 5, 0, 1)
    skin = color[int(cy - r * 1.1), int(cx)]
    color = lay(color, skin, patch)
    t = np.linspace(0, np.pi, 40)
    lip = np.linspace(1, -1, 40)
    bowl = np.stack([cx + r * np.cos(t), cy - r * 0.35 + r * 1.25 * np.sin(t) ** 0.8], 1)
    top = np.stack([cx - r * lip, cy - r * 0.35 + r * 0.22 * np.sin(np.pi * np.abs(lip))], 1)
    shape = np.concatenate([bowl, top])
    mouth = filled(color.shape[:2], shape)
    middle = shape.mean(0)
    inside = filled(color.shape[:2], middle + (shape - middle) * 0.80)
    color = lay(color, ink, mouth)
    color = lay(color, (0.50, 0.12, 0.24), inside)
    tongue = disc(color.shape[:2], (cx, cy + r * 0.95, r * 0.62))
    return lay(color, (0.97, 0.50, 0.55), tongue * inside)


def chin_edge(x: np.ndarray, chin: tuple[float, float, float, float]) -> np.ndarray:
    """How low the head reaches at each x."""
    cx, cy, half, rise = chin
    return cy - rise * (1 - np.sqrt(np.clip(1 - ((x - cx) / half) ** 2, 0, 1)))


def jewel(color: np.ndarray, spot: Spot) -> np.ndarray:
    """Volume and a shine for the jewel: only where its own color is."""
    cx, cy, r = spot
    x, y = grid(color.shape[:2])
    warm = np.clip((color[..., 0] - color[..., 2] - 0.30) / 0.15, 0, 1)
    near = warm * (np.hypot(x - cx, y - cy) < r * 1.3)
    low = np.clip((y - cy + (x - cx) * 0.4) / r * 0.8, 0, 1)
    color = lay(color, (0.86, 0.26, 0.10), near * low * 0.75)
    color = lay(color, (1.0, 0.80, 0.42), near * disc(near.shape, (cx - r * 0.3, cy - r * 0.2, r * 0.6), r * 0.7) * 0.7)
    shine = ((x - cx + r * 0.42) / (r * 0.24)) ** 2 + ((y - cy + r * 0.36) / (r * 0.16)) ** 2
    return lay(color, (1, 1, 1), np.clip((1 - shine) * 3, 0, 1) * 0.95)


def chin_shadow(alpha: np.ndarray, chin: tuple[float, float, float, float]) -> np.ndarray:
    """What the head throws on the body under it."""
    cx, _, half, _ = chin
    x, y = grid(alpha.shape)
    edge = chin_edge(x, chin)
    below = np.clip((y - edge) / 2, 0, 1) * np.clip(1 - (y - edge) / 26, 0, 1)
    return blur(below * (np.abs(x - cx) < half), 1.5)


def lit(color: np.ndarray, alpha: np.ndarray, body: Body, avatar: Avatar) -> np.ndarray:
    """The flat drawing as a round form under one light."""
    inside = cv2.distanceTransform((alpha > 0.6).astype(np.uint8), cv2.DIST_L2, 5)
    reach = 0.16 * alpha.shape[0]
    round_ = np.sqrt(np.clip(1 - (1 - np.minimum(inside / reach, 1)) ** 2, 0, 1))
    dy, dx = np.gradient(blur(round_, alpha.shape[0] * 0.012) * reach)
    facing = np.clip(-(dx * LIGHT[0] + dy * LIGHT[1]) / 1.2, -1, 1)
    light, dark = np.clip(facing, 0, 1), np.clip(-facing, 0, 1)
    shade = 1 - np.array(body.shade)
    color = color * (1 - avatar.shading * dark[..., None] * shade)
    color = color * (1 - 0.5 * chin_shadow(alpha, body.chin)[..., None] * shade)
    # Light on the forms, not on the ink: an outline stays dark all round.
    light = light * np.clip((color.mean(2) - 0.3) / 0.25, 0, 1)
    return 1 - (1 - color) * (1 - 0.2 * light[..., None])


def placed(art: np.ndarray, avatar: Avatar) -> np.ndarray:
    """Cutout pixels moved to the picture: scaled, tilted round its middle."""
    h, w = art.shape[:2]
    turn = cv2.getRotationMatrix2D((w / 2, h * 0.55), avatar.tilt, avatar.scale)
    turn[0, 2] += SIZE / 2 - w / 2
    turn[1, 2] += avatar.top + h * 0.55 * (avatar.scale - 1)
    return cv2.warpAffine(art.astype(np.float32), turn, (SIZE, SIZE), flags=cv2.INTER_CUBIC)


def flake(picture: np.ndarray, spot: Spot) -> np.ndarray:
    mask = np.zeros((SIZE, SIZE), np.float32)
    for turn in (90, 150, 210):
        arm = np.array((np.cos(np.radians(turn)), np.sin(np.radians(turn)))) * spot[2]
        ends = [(int(spot[0] + s * arm[0]), int(spot[1] + s * arm[1])) for s in (-1, 1)]
        cv2.line(mask, *ends, 1.0, 7, cv2.LINE_AA)
    return lay(picture, (1, 1, 1), mask * 0.95)


def sparkle(picture: np.ndarray, spot: Spot) -> np.ndarray:
    turn = np.radians(np.arange(8) * 45)
    reach = np.where(np.arange(8) % 2, spot[2] * 0.26, spot[2])
    points = np.stack([spot[0] + reach * np.sin(turn), spot[1] - reach * np.cos(turn)], 1)
    return lay(picture, (1, 1, 0.94), filled((SIZE, SIZE), points) * 0.95)


def yuzu(picture: np.ndarray, spot: Spot) -> np.ndarray:
    """A fruit adrift: its lower third under the water."""
    cx, cy, r = spot
    x, y = grid((SIZE, SIZE))
    above = np.clip((cy + r * 0.45 + 3 * np.sin(x / 9) - y) / 1.5, 0, 1)
    ink = (0.50, 0.24, 0.03)
    for grow in (1.5, 1.95):
        ring = np.abs(np.hypot((x - cx) / (r * grow), (y - cy - r * 0.45) / (r * grow * 0.28)) - 1)
        picture = lay(picture, (1, 0.96, 0.72), np.clip(1 - ring * r / 3.5, 0, 1) * 0.8 * (y > cy))
    picture = lay(picture, ink, disc((SIZE, SIZE), spot) * above)
    skin = disc((SIZE, SIZE), (cx, cy, r - 4)) * above
    picture = lay(picture, (1.0, 0.62, 0.08), skin)
    picture = lay(picture, (1.0, 0.86, 0.30), skin * disc((SIZE, SIZE), (cx - r * 0.25, cy - r * 0.3, r * 0.65), r * 0.8))
    picture = lay(picture, (1, 1, 1), disc((SIZE, SIZE), (cx - r * 0.42, cy - r * 0.45, r * 0.13), 2) * 0.9)
    t = np.linspace(0, np.pi, 24)
    along = np.concatenate([t, t[::-1]]) / np.pi
    wide = np.concatenate([np.sin(t), -np.sin(t)]) * r * 0.24
    leaf = np.stack([cx + along * r * 0.95 + wide * 0.45, cy - r * 0.92 - along * r * 0.5 + wide], 1)
    middle = leaf.mean(0)
    picture = lay(picture, (0.16, 0.30, 0.08), filled((SIZE, SIZE), middle + (leaf - middle) * 1.22))
    return lay(picture, (0.45, 0.74, 0.22), filled((SIZE, SIZE), leaf))


def bath(picture: np.ndarray, level: float, body: np.ndarray) -> np.ndarray:
    """Warm water over the body, which shows through, with a bright waterline."""
    x, y = grid((SIZE, SIZE))
    edge = level + 5 * np.sin(x / 41) + 3 * np.sin(x / 17 + 1)
    under = np.clip((y - edge) / 1.5, 0, 1)
    deep = np.clip((y - edge) / (SIZE - level), 0, 1)[..., None]
    water = np.array((1.0, 0.80, 0.34)) * (1 - deep) + np.array((0.90, 0.54, 0.08)) * deep
    picture = lay(picture, water, under * (0.82 - 0.34 * body))
    crest = np.clip(1 - np.abs(y - edge) / 3.5, 0, 1)
    for drop, gain in ((44, 0.35), (92, 0.28), (146, 0.22)):
        wave = level + drop + 4 * np.sin(x / 33 + drop)
        crest = np.maximum(crest, gain * np.clip(1 - np.abs(y - wave) / 3, 0, 1) * (np.sin(x / 47 + drop) > -0.1))
    return lay(picture, (1, 0.98, 0.84), blur(crest, 0.8) * 0.85)


def paint(avatar: Avatar, cutouts: Path) -> Image.Image:
    body = BODIES[avatar.champion]
    name = "-".join(filter(None, (avatar.champion, avatar.mood)))
    color, alpha = cutout(cutouts / f"{name}.png")
    if avatar.smile:
        color = open_smile(color, avatar.smile, body.ink)
    color = lit(color, alpha, body, avatar)
    if avatar.gem:
        color = jewel(color, avatar.gem)
    laid = placed(color * alpha[..., None], avatar).clip(0, 1)
    mask = placed(alpha, avatar).clip(0, 1)

    picture = background(avatar)
    picture = 1 - (1 - picture) * (1 - 0.3 * blur(mask, 26)[..., None])
    if avatar.outline:
        round_ = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * avatar.outline + 1,) * 2)
        picture = lay(picture, body.ink, blur(cv2.dilate(mask, round_), 0.8))
    picture = picture * (1 - mask[..., None]) + laid
    if avatar.water is not None:
        picture = bath(picture, avatar.water, mask)
    for draw, spots in ((flake, avatar.flakes), (sparkle, avatar.sparkles), (yuzu, avatar.fruit)):
        for spot in spots:
            picture = draw(picture, spot)
    gray = picture.mean(2, keepdims=True)
    picture = np.clip(gray + (picture - gray) * 1.15, 0, 1)
    # A round picture on nothing, as the library's are.
    circle = disc((SIZE, SIZE), (SIZE / 2 - 0.5, SIZE / 2 - 0.5, SIZE / 2 - 1), 1.5)
    rgba = np.dstack([picture, circle])
    return Image.fromarray((rgba * 255).round().astype(np.uint8), "RGBA")


def main() -> None:
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    cutouts, out = Path(sys.argv[1]), Path(sys.argv[2])
    numbers = [int(n) for n in sys.argv[3:]] or list(AVATARS)
    unknown = [n for n in numbers if n not in AVATARS]
    if unknown:
        raise SystemExit(f"no recipe in AVATARS for {unknown}")
    out.mkdir(parents=True, exist_ok=True)
    for n in numbers:
        file = out / f"ea-avatar-{n:03d}.png"
        paint(AVATARS[n], cutouts).save(file)
        print(file)


if __name__ == "__main__":
    main()
