#!/usr/bin/env python3
"""
Paint library avatars from the game's own drawings: a champion cut out part by
part (scripts/avatar-art/cut.ts; a boss with scripts/boss-art/cut.ts, Cragmuff,
Snoozaku, Lumiwick, Tidelotl and Inkpurr with cut_<name>.sh), each part lit as a round form, before a scene
(scripts/avatar-art/scenes.py). For the avatars whose painting no longer
matches a redrawn champion.

Usage: python3 scripts/avatar-art/paint.py <cutouts> <out> [<avatar number> ...]
Then:  python3 scripts/import-avatars.py <out> --check

Every avatar is a row of AVATARS. Places on a champion are pixels of its
cutout; places in a scene are pixels of the 768 px picture. Needs numpy, Pillow
and opencv-python-headless.
"""
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable

import cv2
import numpy as np
from PIL import Image

import scenes
from brush import SIZE, Color, blur, disc, filled, grid, lay, lighten

Layer = tuple[str, np.ndarray, np.ndarray]  # the rig part, its color, its alpha
LIGHT = np.array((-0.38, -0.74, 0.55))  # from above, a little to the left
FLAT = ("eyes", "flame", "mouth", "veins", "veins~1", "zap", "whole")  # parts with no form of their own, or that shine; a body modeled and lit in one piece


@dataclass(frozen=True)
class Body:
    """What painting one champion needs to know of it."""

    ink: Color  # its outline's color
    flesh: Color | None  # what is behind its see-through parts; None: it has none
    shade: Color  # what a turned-away side is multiplied by
    glint: Color | None = None  # a thin light on a dark body's lit edge, top left


@dataclass(frozen=True)
class Avatar:
    champion: str
    scene: Callable[[], np.ndarray]  # what is behind it
    scale: float  # picture pixels per cutout pixel
    middle: float  # the cutout's x that goes to the picture's middle
    top: float  # where the cutout's top edge goes
    tilt: float = 0  # degrees, to the viewer's left
    rim: Color = (1, 1, 1)  # the light behind it, on its right edge
    outline: int = 0  # extra outline: the anime sets' bold line
    face: Callable[[list[Layer], Body], list[Layer]] | None = None
    front: Callable[[np.ndarray], np.ndarray] | None = None  # what is before it
    parts: str = ""  # its folder of cutouts, if not the avatar's number
    behind: "Avatar | None" = None  # one more in the picture, behind it


# --- Faces the rig hasn't got ---------------------------------------------


def on_part(layers: list[Layer], part: str, change) -> list[Layer]:
    return [(n, *change(c, a)) if n == part else (n, c, a) for n, c, a in layers]


def wiped(color: np.ndarray, x: float, y: float, rx: float, ry: float) -> np.ndarray:
    """The skin without what is drawn on it there."""
    gx, gy = grid(color.shape[:2])
    spot = (np.hypot((gx - x) / rx, (gy - y) / ry) < 1).astype(np.uint8)
    skin = cv2.inpaint((color * 255).astype(np.uint8), spot, 5, cv2.INPAINT_TELEA)
    return lay(color, skin.astype(np.float32) / 255, blur(spot, 1.2))


def stroke(shape: tuple[int, int], points, width: float) -> np.ndarray:
    """A round-ended line through the points of a curve."""
    big = np.zeros((shape[0] * 4, shape[1] * 4), np.uint8)
    line = np.round(np.array(points) * 4).astype(np.int32)
    cv2.polylines(big, [line], False, 255, round(width * 4), cv2.LINE_AA)
    for end in (line[0], line[-1]):
        cv2.circle(big, tuple(int(v) for v in end), round(width * 2), 255, -1)
    return cv2.resize(big, shape[::-1], interpolation=cv2.INTER_AREA) / 255


def curve(a, b, c, steps: int = 30) -> np.ndarray:
    """From a to c, pulled toward b."""
    t = np.linspace(0, 1, steps)[:, None]
    a, b, c = (np.array(p, float) for p in (a, b, c))
    return a * (1 - t) ** 2 + 2 * b * t * (1 - t) + c * t**2


def laughing(layers: list[Layer], body: Body) -> list[Layer]:
    """Glacelle's closed smile opened wide (its cheering pose leans 8 degrees)."""

    def mouth(color, alpha):
        shape = color.shape[:2]
        color = wiped(color, 174, 316, 30, 16)
        turn = cv2.getRotationMatrix2D((174, 312), -8, 1)
        bowl = np.concatenate([curve((143, 304), (174, 312), (205, 304)), curve((205, 304), (204, 346), (174, 347)), curve((174, 347), (144, 346), (143, 304))])
        bowl = bowl @ turn[:, :2].T + turn[:, 2]
        middle = bowl.mean(0)
        inside = filled(shape, middle + (bowl - middle) * 0.82)
        color = lay(color, body.ink, filled(shape, bowl))
        color = lay(color, (0.52, 0.12, 0.24), inside)
        return lay(color, (1.0, 0.52, 0.56), disc(shape, (172, 348, 17)) * inside), alpha

    return on_part(layers, "head", mouth)


def scheming(layers: list[Layer], body: Body) -> list[Layer]:
    """Cindrake's low brows, half-shut eyes and a grin up on one side."""

    def eyes(color, alpha):
        shape = alpha.shape
        # Its thin brows go; heavy ones lie on the eyes, low toward the nose.
        gx, gy = grid(shape)
        alpha = alpha * np.clip((gy - 279) / 2, 0, 1)
        for side in (-1, 1):
            at = lambda x, y: (201 + side * x, y)
            lid = [at(16, 252), at(16, 319), at(70, 304), at(128, 286), at(128, 252)]
            alpha = alpha * (1 - filled(shape, np.array(lid, float)))
            brow = np.concatenate([
                curve(at(24, 312), at(74, 296), at(126, 268)),
                curve(at(126, 268), at(74, 268), at(30, 287)),
                curve(at(30, 287), at(16, 297), at(24, 312)),
            ])
            mark = filled(shape, brow)
            color = lay(color, (0.20, 0.07, 0.08), mark)
            alpha = np.maximum(alpha, mark)
        return color, alpha

    def mouth(color, alpha):
        shape = alpha.shape
        color = wiped(color, 201, 371, 56, 20)
        grin = curve((158, 362), (202, 394), (235, 359))
        color = lay(color, body.ink, stroke(shape, grin, 6))
        color = lay(color, body.ink, stroke(shape, curve((228, 353), (238, 355), (242, 364)), 5))
        fang = np.array([(177, 373), (196, 377), (186, 393)], float)
        color = lay(color, body.ink, filled(shape, fang.mean(0) + (fang - fang.mean(0)) * 1.5))
        return lay(color, (1, 1, 1), filled(shape, fang)), alpha

    return on_part(on_part(layers, "eyes", eyes), "head", mouth)


def drained(layers: list[Layer], _body: Body) -> list[Layer]:
    """Inkpurr's tail without its falling ink, trimmed to what is left: held up
    and turned this far, its drops would fall sideways."""

    def tail(color, alpha):
        gold = ((alpha > 0.9) & (color[..., 0] > 0.8) & (color[..., 2] < 0.7)).astype(np.uint8)
        (x, y), _ = cv2.minEnclosingCircle(cv2.findNonZero(gold))
        # The moon with its outline, which is the picture's top edge; past it, only the tail is large.
        gx, gy = grid(alpha.shape)
        past = np.hypot(gx - x, gy - y) > y + 0.5
        _, parts, sizes, _ = cv2.connectedComponentsWithStats((past & (alpha > 0.02)).astype(np.uint8))
        largest = 1 + int(np.argmax(sizes[1:, cv2.CC_STAT_AREA]))
        alpha = alpha * (~past | (parts == largest))
        left, top, wide, high = cv2.boundingRect((alpha > 0.02).astype(np.uint8))
        return color[top : top + high, left : left + wide], alpha[top : top + high, left : left + wide]

    return on_part(layers, "whole", tail)


# --- The library's avatars -------------------------------------------------

BODIES = {
    "cindrake": Body(ink=(0.33, 0.12, 0.08), flesh=(0.95, 0.42, 0.22), shade=(0.66, 0.24, 0.26)),
    "glacelle": Body(ink=(0.10, 0.29, 0.48), flesh=(0.74, 0.92, 1.0), shade=(0.40, 0.56, 0.90)),
    "fizz": Body(ink=(0.36, 0.17, 0.03), flesh=None, shade=(0.90, 0.50, 0.22)),
    "crackle": Body(ink=(0.05, 0.12, 0.34), flesh=None, shade=(0.36, 0.40, 0.82)),
    "cragmuff": Body(ink=(0.20, 0.09, 0.06), flesh=(0.96, 0.92, 0.82), shade=(0.62, 0.44, 0.40)),
    "snoozaku": Body(ink=(0.16, 0.10, 0.33), flesh=(0.98, 0.90, 0.66), shade=(0.62, 0.54, 0.82)),
    "lumiwick": Body(ink=(0.23, 0.05, 0.04), flesh=(1.0, 0.90, 0.70), shade=(0.78, 0.42, 0.40)),
    "tidelotl": Body(ink=(0.30, 0.05, 0.12), flesh=(1.0, 0.52, 0.42), shade=(0.66, 0.42, 0.56)),
    "inkpurr": Body(ink=(0.05, 0.02, 0.10), flesh=(0.22, 0.14, 0.48), shade=(0.50, 0.40, 0.80), glint=(0.74, 0.62, 1.0)),
    "sunbara": Body(ink=(0.38, 0.20, 0.09), flesh=(0.97, 0.80, 0.56), shade=(0.78, 0.46, 0.34)),
}
def ink_tail(number: int, scene: Callable[[], np.ndarray], outline: int = 0) -> Avatar:
    """Inkpurr's tail, brought in close behind its ear with its moon whole in the round frame."""
    return Avatar(
        "inkpurr", scene, 1.35, 256, 38, rim=(0.40, 0.28, 0.62), outline=outline, parts=f"{number}-tail",
        face=drained,
    )


AVATARS = {
    11: Avatar(
        "glacelle", scenes.snowfall, 1.62, 176, 30, tilt=3, rim=(0.86, 0.96, 1.0),
    ),
    37: Avatar(
        "glacelle", scenes.ice_burst, 1.56, 186, 40, rim=(1, 1, 1), outline=3,
        face=laughing,
    ),
    13: Avatar(
        "sunbara", scenes.sunrise, 1.60, 190, 22, tilt=-7, rim=(1.0, 0.95, 0.72),
    ),
    39: Avatar(
        "sunbara", scenes.petals, 1.52, 214, 34, rim=(1.0, 0.97, 0.80), outline=3,
    ),
    54: Avatar(
        "cindrake", scenes.embers, 1.60, 203, 26, tilt=-5, rim=(1.0, 0.74, 0.28),
        outline=2, face=scheming,
    ),
    65: Avatar(
        "sunbara", scenes.bathhouse, 1.36, 188, 20, tilt=4, rim=(1.0, 0.94, 0.66),
        front=scenes.bathwater,
    ),
    19: Avatar("cragmuff", scenes.rosy, 1.52, 158, 74, tilt=4, rim=(1.0, 0.90, 0.78)),
    45: Avatar("cragmuff", scenes.rosy_beams, 1.52, 335, 74, tilt=-4, rim=(1.0, 0.94, 0.84), outline=4),
    71: Avatar("cragmuff", scenes.gilded, 1.50, 332, 66, tilt=3, rim=(1.0, 0.84, 0.40), outline=1),
    20: Avatar("tidelotl", scenes.lagoon, 1.12, 400, 14, rim=(1.0, 0.94, 0.78)),
    46: Avatar("tidelotl", scenes.lagoon_beams, 1.16, 378, 112, rim=(1.0, 0.92, 0.74), outline=4),
    72: Avatar("tidelotl", scenes.lagoon_sparkle, 1.06, 414, 34, rim=(1.0, 0.94, 0.72), outline=1),
    21: Avatar(
        "inkpurr", scenes.lantern_dusk, 2.1, 160, 122, tilt=3, rim=(0.40, 0.28, 0.62),
        behind=ink_tail(21, scenes.lantern_dusk),
    ),
    47: Avatar(
        "inkpurr", scenes.lilac_beams, 2.0, 184, 122, tilt=-3, rim=(0.40, 0.28, 0.62), outline=4,
        behind=ink_tail(47, scenes.lilac_beams, outline=4),
    ),
    73: Avatar(
        "inkpurr", scenes.lanterns_lit, 2.05, 172, 84, tilt=5, rim=(0.52, 0.34, 0.26), outline=1,
        behind=ink_tail(73, scenes.lanterns_lit, outline=1),
    ),
    22: Avatar("snoozaku", scenes.night, 0.95, 338, 78, rim=(1.0, 0.94, 0.72)),
    48: Avatar("snoozaku", scenes.night_beams, 0.88, 392, 92, rim=(1.0, 0.94, 0.72), outline=4),
    74: Avatar("snoozaku", scenes.starlight, 0.95, 338, 78, rim=(1.0, 0.92, 0.62), outline=1),
    24: Avatar("lumiwick", scenes.cloudtops, 1.06, 326, 60, tilt=5, rim=(0.34, 0.27, 0.18)),
    50: Avatar("lumiwick", scenes.temper_beams, 1.09, 322, 48, rim=(0.34, 0.27, 0.20), outline=4),
    76: Avatar("lumiwick", scenes.feast_night, 0.95, 386, 112, tilt=7, rim=(0.36, 0.28, 0.16), outline=1),
    25: Avatar("fizz", scenes.soft_storm, 0.82, 382, 44, tilt=3, rim=(1.0, 0.94, 0.62)),
    26: Avatar("crackle", scenes.pale_storm, 0.74, 306, 34, tilt=-4, rim=(0.80, 0.94, 1.0)),
    51: Avatar("fizz", scenes.bold_storm, 0.80, 405, 44, tilt=9, rim=(1.0, 0.92, 0.50), outline=4),
    52: Avatar("crackle", scenes.golden_storm, 0.76, 306, 34, tilt=-6, rim=(0.70, 0.94, 1.0), outline=4),
    77: Avatar(
        "crackle", scenes.two_charges, 0.62, 138, 154, tilt=-8, rim=(0.62, 0.92, 1.0),
        outline=2, parts="52",
        behind=Avatar(
            "fizz", scenes.two_charges, 0.60, 640, 70, tilt=9, rim=(1.0, 0.90, 0.46),
            outline=2, parts="51",
        ),
    ),
}

# --- Painting --------------------------------------------------------------


def cutout(folder: Path) -> list[Layer]:
    """The champion's rig parts, back to front."""
    files = sorted(folder.glob("*.png"))
    if not files:
        raise SystemExit(f"no parts in {folder}: run cut.ts first")
    layers = []
    for file in files:
        art = np.asarray(Image.open(file).convert("RGBA")).astype(np.float32) / 255
        layers.append((file.stem.split("-", 1)[1], art[..., :3], art[..., 3]))
    return joined(layers)


def joined(layers: list[Layer]) -> list[Layer]:
    """A part the rig draws in pieces ("cloth", then "cloth~1") as one: lit
    piece by piece, it would show a seam. The pieces meet edge to edge, so
    where both are half there, together they are whole."""
    whole: list[Layer] = []
    for part, color, alpha in layers:
        if whole and part.split("~")[0] == whole[-1][0].split("~")[0]:
            name, under, mask = whole.pop()
            rest = np.minimum(mask, 1 - alpha)
            mixed = color * alpha[..., None] + under * rest[..., None]
            whole.append((name, mixed / np.maximum(alpha + rest, 1e-3)[..., None], alpha + rest))
        else:
            whole.append((part, color, alpha))
    return whole


def solid(color: np.ndarray, mask: np.ndarray, form: np.ndarray, flesh: Color) -> tuple[np.ndarray, np.ndarray]:
    """The see-through places of its form (not of a glow) made whole: flesh behind them."""
    whole = cv2.morphologyEx((form > 0.12).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
    inner = blur(cv2.erode(whole, np.ones((9, 9), np.uint8)), 1.5)
    behind = lay(np.broadcast_to(flesh, color.shape), color, mask)
    return lay(color, behind, inner), np.maximum(mask, inner)


def placed(art: np.ndarray, avatar: Avatar) -> np.ndarray:
    """Cutout pixels moved to the picture: scaled, tilted round its middle."""
    h = art.shape[0]
    turn = cv2.getRotationMatrix2D((avatar.middle, h * 0.55), avatar.tilt, avatar.scale)
    turn[0, 2] += SIZE / 2 - avatar.middle
    turn[1, 2] += avatar.top + h * 0.55 * (avatar.scale - 1)
    return cv2.warpAffine(art.astype(np.float32), turn, (SIZE, SIZE), flags=cv2.INTER_CUBIC)


def moved(mask: np.ndarray, dx: float, dy: float) -> np.ndarray:
    return cv2.warpAffine(mask.astype(np.float32), np.float32([[1, 0, dx], [0, 1, dy]]), mask.shape[::-1])


def round_form(color: np.ndarray, alpha: np.ndarray, body: Body) -> np.ndarray:
    """One part as a round form under the light: its lit top, its shaded side."""
    deep = cv2.distanceTransform((alpha > 0.12).astype(np.uint8), cv2.DIST_L2, 5)
    reach = max(8.0, float(deep.max()) * 0.95)
    height = np.sqrt(np.clip(1 - (1 - np.minimum(deep / reach, 1)) ** 2, 0, 1)) * reach
    dy, dx = np.gradient(blur(height, max(3.0, reach * 0.10)))
    facing = (-dx * LIGHT[0] - dy * LIGHT[1] + LIGHT[2]) / np.sqrt(dx**2 + dy**2 + 1)
    dark = np.clip((0.52 - facing) / 0.85, 0, 1)[..., None]
    color = color * (1 - 0.62 * dark * (1 - np.array(body.shade)))
    # Light on the form, not on the ink: an outline stays dark all round.
    skin = np.clip((color.mean(2) - 0.35) / 0.25, 0, 1)
    glow = np.clip((facing - 0.72) / 0.28, 0, 1) ** 1.5 * skin
    return 1 - (1 - color) * (1 - 0.30 * glow[..., None])


def figure(avatar: Avatar, layers: list[Layer], body: Body) -> tuple[np.ndarray, np.ndarray]:
    """The whole champion, each part lit and shading the parts behind it."""
    color = np.zeros((SIZE, SIZE, 3), np.float32)
    mask, form = np.zeros((SIZE, SIZE), np.float32), np.zeros((SIZE, SIZE), np.float32)
    for part, art, alpha in layers:
        flat = part in FLAT
        over = placed(alpha, avatar).clip(0, 1)
        own = placed(art * alpha[..., None], avatar) / np.maximum(over, 1e-3)[..., None]
        own = own.clip(0, 1)
        if not flat:
            own = round_form(own, over, body)
            form = np.maximum(form, over)
            fall = blur(moved(over, 5, 20), 11)[..., None] * (1 - np.array(body.shade))
            color = color * (1 - 0.75 * fall)
        whole = over + mask * (1 - over)
        color = (own * over[..., None] + color * (mask * (1 - over))[..., None]) / np.maximum(whole, 1e-3)[..., None]
        mask = whole
    return (color, mask) if body.flesh is None else solid(color, mask, form, body.flesh)


def finished(color: np.ndarray, mask: np.ndarray, avatar: Avatar, body: Body) -> np.ndarray:
    """The champion as one: darker low down, a soft light along its right edge."""
    _, y = grid(mask.shape)
    low = np.clip((y / SIZE - 0.52) / 0.48, 0, 1)[..., None]
    color = color * (1 - 0.24 * low * (1 - np.array(body.shade)))
    there = (mask > 0.6).astype(np.uint8)
    inside = cv2.erode(there, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (19, 19))).astype(np.float32)
    edge = blur(inside * (1 - moved(inside, -13, 5)), 3.5) * blur(inside, 1.5)
    color = 1 - (1 - color) * (1 - 0.62 * edge[..., None] * np.array(avatar.rim))
    return glinted(color, mask, body.glint) if body.glint else color


def glinted(color: np.ndarray, mask: np.ndarray, glint: Color) -> np.ndarray:
    """A thin light along the edge of what is dark, where the light comes from:
    a black body stands clear of a picture its own color, at badge size too."""
    there = (mask > 0.6).astype(np.float32)
    dark = blur(np.clip(1 - color.max(2) / 0.55, 0, 1), 2)
    # The soft light on its form, then the thin one on its very edge.
    form = blur(there * (1 - moved(there, 46, 40)), 20) * there
    color = lighten(color, np.array(glint) * (0.55, 0.45, 0.8), form * dark * 0.6)
    edge = blur(there * (1 - moved(there, 10, 8)), 1.2)
    return lay(color, glint, edge * dark)


def lit(avatar: Avatar, parts: Path) -> tuple[np.ndarray, np.ndarray]:
    """The champion cut out in this folder, lit and finished: its color, its alpha."""
    body = BODIES[avatar.champion]
    layers = cutout(parts)
    if avatar.face:
        layers = avatar.face(layers, body)
    color, mask = figure(avatar, layers, body)
    return finished(color, mask, avatar, body), mask


def set_in(picture: np.ndarray, avatar: Avatar, parts: Path) -> np.ndarray:
    """The champion before what is already painted."""
    color, mask = lit(avatar, parts)
    # Light round it, so it stands clear of the scene.
    picture = 1 - (1 - picture) * (1 - 0.35 * blur(mask, 30)[..., None] * np.array(avatar.rim))
    if avatar.outline:
        round_ = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * avatar.outline + 1,) * 2)
        grown = cv2.dilate((mask > 0.75).astype(np.float32), round_)
        picture = lay(picture, BODIES[avatar.champion].ink, blur(grown, 0.9))
    return lay(picture, color, mask)


def paint(number: int, cutouts: Path) -> Image.Image:
    avatar = AVATARS[number]
    picture = avatar.scene()
    for one in filter(None, (avatar.behind, avatar)):
        picture = set_in(picture, one, cutouts / (one.parts or str(number)))
    if avatar.front:
        picture = avatar.front(picture)
    gray = picture.mean(2, keepdims=True)
    picture = np.clip(gray + (picture - gray) * 1.12, 0, 1)
    # A round picture on nothing, as the library's are.
    circle = disc((SIZE, SIZE), (SIZE / 2 - 0.5, SIZE / 2 - 0.5, SIZE / 2 - 1), 1.5)
    return Image.fromarray((np.dstack([picture, circle]) * 255).round().astype(np.uint8), "RGBA")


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
        paint(n, cutouts).save(file)
        print(file)


if __name__ == "__main__":
    main()
