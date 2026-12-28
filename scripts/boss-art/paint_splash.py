#!/usr/bin/env python3
"""
Paint a raid boss's splash from the game's own drawing: the boss cut out part by
part (cut.ts), lit as the avatars are (scripts/avatar-art/paint.py), standing in
its arena's painting with nobody in it (plates/<boss>.webp).

Usage: python3 scripts/boss-art/paint_splash.py <cutouts> <boss> <out.png>
Then:  python3 docs/ui-remodel/tools/boss-art.py <boss> <out.png> <x0 y0 x1 y1 round the boss>
       (the splash, portrait and thumbnail)

Beside <out.png> it writes <out>-lower.webp, the boss page's own cut
(docs/mobile-raid-layout.md): the same painting under more sky (plates/<boss>-sky.webp).

Places are pixels of the 1536 x 1024 splash. Needs numpy, Pillow and opencv-python-headless.
"""
import sys
from dataclasses import dataclass
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent / "avatar-art"))
from brush import SIZE, Color, blur, lay, lighten  # noqa: E402
from paint import Avatar, lit  # noqa: E402

import terrace  # noqa: E402

W, H = 1536, 1024
MEETS = 14  # rows over which the boss page's sky fades into the painting


@dataclass(frozen=True)
class Figure:
    """One body in the splash."""

    pose: str  # its folder of cutouts (poses.ts)
    kind: str  # what it is made of (paint.py, BODIES)
    middle: tuple[float, float]  # where its own middle goes
    height: float
    tilt: float  # degrees, to the viewer's left
    light: Color  # what it gives off: its rim, its glow, its light on the floor
    floor: float  # how far below its feet the floor shows it again
    bolts: tuple[tuple[tuple[float, float], ...], ...] = ()  # its current, point to point


# Back to front.
SPLASHES: dict[str, list[Figure]] = {
    "emberwing": [Figure("splash-lumiwick", "lumiwick", (672, 318), 572, 0, terrace.FLAME, 90)],
    "storm-twins": [
        Figure("splash-fizz", "fizz", (612, 234), 436, 7, (1.0, 0.76, 0.26), 120, (
            ((726, 218), (790, 262), (852, 256)),  # into the storm's own loop
            ((742, 262), (800, 240), (850, 250)),
            ((398, 172), (330, 214), (352, 262), (376, 304)),
            ((556, 44), (522, 24), (478, 52)), ((634, 26), (672, 20), (712, 50)),
        )),
        Figure("splash-crackle", "crackle", (872, 548), 462, -6, (0.30, 0.74, 1.0), 40, (
            ((986, 372), (1040, 402), (1086, 432)),
            ((662, 664), (610, 712), (560, 690)),
            ((1062, 712), (1090, 742), (1120, 752)),
        )),
    ],
}


def standing(figure: Figure, cutouts: Path) -> tuple[np.ndarray, np.ndarray]:
    """The body lit, at its place in the splash: its color, its alpha."""
    parts = cutouts / figure.pose
    first = next(iter(sorted(parts.glob("*.png"))), None)
    if first is None:
        raise SystemExit(f"no parts in {parts}: run cut.ts first")
    width, height = Image.open(first).size
    scale = 640 / max(width, height)  # room to tilt in the avatar's picture
    pose = Avatar(
        figure.kind, lambda: np.zeros(()), scale, width / 2,
        (SIZE - height * scale) / 2, figure.tilt, rim=figure.light,
    )
    color, mask = lit(pose, parts)
    size = figure.height / (height * scale)
    x, y = figure.middle
    # Brought down in two steps' worth of pixels, so no edge turns to stairs.
    soft = max(0.01, 0.42 / size - 0.42)
    move = np.float32([[size, 0, x - size * SIZE / 2], [0, size, y - size * SIZE / 2]])
    down = lambda a: cv2.warpAffine(blur(a, soft), move, (W, H), flags=cv2.INTER_LINEAR)
    over = down(mask).clip(0, 1)
    return (down(color * mask[..., None]) / np.maximum(over, 1e-3)[..., None]).clip(0, 1), over


def electric(color: np.ndarray, mask: np.ndarray, figure: Figure) -> np.ndarray:
    """Charged and rained on: it shines from inside, its ink softens at the
    edge that light reaches, and the wet catches it from above."""
    bright = color.mean(2)
    body = blur(mask, 1.2)
    # The marbling in its skin is current.
    veins = np.clip((bright - blur(bright, 9)) * 5.5 - 0.10, 0, 1) * (bright > 0.62) * body
    color = lighten(color, (1, 1, 1), veins * 0.55)
    color = lighten(color, figure.light, blur(veins, 6) * 0.75 * body)
    # Strong color inside, instead of a print's flat one.
    gray = color.mean(2, keepdims=True)
    color = (gray + (color - gray) * 1.16).clip(0, 1)
    # The ink at its rim takes the color of the light behind it, most on top.
    y = np.gradient(blur(mask, 5))[0]
    rim = np.clip(mask - blur(mask, 7), 0, 1) * 2 * (0.45 + 0.55 * np.clip(y * 18, 0, 1))
    color = lighten(color, figure.light, rim.clip(0, 1) * 0.80)
    # Wet: thin bright runs under each upper edge of its forms.
    relief = blur(bright, 2.2)
    wet = np.clip((np.gradient(relief)[0] - 0.012) * 26, 0, 1) * (bright > 0.45) * body
    return lighten(color, (1, 1, 1), blur(wet, 0.8) * 0.42)


def bolt(picture: np.ndarray, points, light: Color, seed: int) -> np.ndarray:
    """Current through these points: jagged, forked, white at its heart."""
    rng = np.random.default_rng(seed)

    def jagged(path, rough: float) -> np.ndarray:
        path = np.array(path, float)
        while np.hypot(*np.diff(path, axis=0).T).max() > 9:
            middles = (path[1:] + path[:-1]) / 2
            long = np.hypot(*np.diff(path, axis=0).T)[:, None]
            middles += rng.normal(size=middles.shape) * long * rough
            both = np.empty((len(path) + len(middles), 2))
            both[::2], both[1::2] = path, middles
            path = both
        return path

    def drawn(path, width: float) -> np.ndarray:
        big = np.zeros((H * 2, W * 2), np.uint8)
        cv2.polylines(big, [np.round(path * 2).astype(np.int32)], False, 255, max(1, round(width * 2)), cv2.LINE_AA)
        return cv2.resize(big, (W, H), interpolation=cv2.INTER_AREA) / 255

    main_ = jagged(points, 0.13)
    heart, forks = drawn(main_, 3.2), np.zeros((H, W))
    for at in rng.choice(np.arange(2, len(main_) - 1), min(3, len(main_) - 3), replace=False):
        way = main_[at + 1] - main_[at - 2] + rng.normal(size=2) * 14
        end = main_[at] + way / max(1, np.hypot(*way)) * rng.uniform(22, 46)
        forks = np.maximum(forks, drawn(jagged([main_[at], end], 0.16), 1.2))
    lines = np.maximum(heart, forks * 0.8)
    picture = lighten(picture, light, blur(lines, 11).clip(0, 1) * 1.5)
    picture = lighten(picture, light, blur(lines, 2.4) * 1.0)
    return lay(picture, (1.0, 0.99, 0.93), lines * 0.92)


def on_wet_floor(picture: np.ndarray, figure: Figure, color, mask) -> np.ndarray:
    """Its shade and its light on the wet stone below it, broken up by ripples."""
    ys = np.nonzero(mask.max(1) > 0.5)[0]
    foot = float(ys[-1]) + figure.floor
    y, x = np.mgrid[:H, :W].astype(np.float32)
    ripple = 5 * np.sin(y / 5.2) + 3 * np.sin(y / 2.3 + x / 90)
    source = foot - (y - foot) * 1.5
    seen = lambda a: cv2.remap(a.astype(np.float32), x + ripple, source, cv2.INTER_LINEAR)
    fade = np.clip((y - foot + figure.floor * 0.4) / 40, 0, 1) * np.clip(1 - (y - foot) / 260, 0, 1)
    there = blur(seen(mask), 4) * fade
    broken = 0.62 + 0.38 * np.sin(y / 3.4 + 2 * np.sin(x / 47))
    picture = lay(picture, blur(seen(color), 4) * 0.72, there * broken * 0.62)
    return lighten(picture, figure.light, blur(there, 26) * 0.34)


def set_in(picture: np.ndarray, figure: Figure, color, mask) -> np.ndarray:
    """The body in the scene: its light round it, its shade on what is behind."""
    picture = on_wet_floor(picture, figure, color, mask)
    picture = lay(picture, picture * 0.6, blur(np.roll(mask, 14, 0), 12) * 0.5)
    picture = lighten(picture, figure.light, blur(mask, 60) * 0.34)
    picture = lighten(picture, figure.light, blur(mask, 12) * 0.55)
    picture = lay(picture, electric(color, mask, figure), mask)
    for n, points in enumerate(figure.bolts):
        picture = bolt(picture, points, figure.light, 7 + n)
    return lighten(picture, figure.light, blur(mask * color.mean(2) ** 3, 10) * 0.12)


def rain(picture: np.ndarray) -> np.ndarray:
    """The nearest drops fall before the bodies as they do before the walls."""
    rng = np.random.default_rng(26)
    drops = np.zeros((H, W), np.uint8)
    for _ in range(170):
        x, y, long = rng.uniform(0, W), rng.uniform(-40, H), rng.uniform(16, 46)
        cv2.line(drops, (int(x), int(y)), (int(x - long * 0.3), int(y + long)), int(rng.uniform(60, 190)), 1, cv2.LINE_AA)
    return lighten(picture, (0.80, 0.88, 1.0), blur(drops / 255, 0.6) * 0.5)


# How a body is set in each arena, and the weather before it all, if any.
ARENAS = {"emberwing": (terrace.set_in, None), "storm-twins": (set_in, rain)}


def splash(boss: str, cutouts: Path) -> Image.Image:
    if boss not in SPLASHES:
        raise SystemExit(f"no splash in SPLASHES for {boss}: {', '.join(SPLASHES)}")
    plate = Image.open(HERE / "plates" / f"{boss}.webp").convert("RGB")
    picture = np.asarray(plate).astype(np.float32) / 255
    place, weather = ARENAS[boss]
    for figure in SPLASHES[boss]:
        picture = place(picture, figure, *standing(figure, cutouts))
    if weather:
        picture = weather(picture)
    return Image.fromarray((picture.clip(0, 1) * 255).round().astype(np.uint8))


def lower(painting: Image.Image, sky: Image.Image) -> Image.Image:
    """The painting moved down under the sky, which overlaps its first rows."""
    down = sky.height - MEETS
    picture = Image.new("RGB", (W, H))
    picture.paste(painting, (0, down))
    fade = np.interp(np.arange(sky.height), (down, sky.height), (255, 0))
    picture.paste(sky, (0, 0), Image.fromarray(np.tile(fade[:, None], W).astype(np.uint8)))
    return picture


def main() -> None:
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    boss, out = sys.argv[2], Path(sys.argv[3])
    painting = splash(boss, Path(sys.argv[1]))
    painting.save(out)
    sky = Image.open(HERE / "plates" / f"{boss}-sky.webp").convert("RGB")
    lower(painting, sky).save(out.with_name(f"{out.stem}-lower.webp"), quality=82, method=6)


if __name__ == "__main__":
    main()
