"""Each chapter's place for the Lobby's story panel, cut from its trail's
own painting (story/world/trail/painted/), and the whole island for the day
all of it is done. Run: python3 scripts/story-lobby-panel/places.py

place-<chapter>.webp (story/intro/panel/painted/): sky, land and road.
Only the early part of a trail, as it looks before its chapter is won
(trail-turns.ts): no Keeper's door and nothing a chapter turns.
"""
import json
from pathlib import Path

from PIL import Image

STORY = Path(__file__).resolve().parents[2] / "apps/client/src/story"
TRAIL = STORY / "world/trail/painted"
OUT = STORY / "intro/panel/painted"
PIECES = json.loads((TRAIL / "pieces.json").read_text())

# A layer is laid out 1080 px tall; every number below is in its hundredths.
TALL = 1080
#: chapter: (middle of the land, middle of its sky, top, bottom), in percent
#: of the layer's height.
PLACES = {
    "c1": (318, 150, 12, 88),
    "c2": (243, 180, 14, 92),
    "c3": (293, 96, 12, 88),
    "c4": (96, 128, 14, 90),
    "c5": (163, 150, 10, 86),
    "c6": (318, 310, 2, 90),
    "c7": (128, 128, 8, 90),
    "finale": (78, 118, 0, 80),
}
SHAPE = (640, 680)
ISLAND = (430, 150, 2400, 1900)


def layer(name: str) -> Image.Image:
    cut = PIECES.get(f"{name}-before") or PIECES[name]
    wide = round(TALL * cut["aspect"])
    whole = Image.new("RGBA", (wide, TALL))
    for p in cut["pieces"]:
        size = (round(wide * p["width"] / 100), round(TALL * p["height"] / 100))
        piece = Image.open(TRAIL / f"{p['file']}.webp").convert("RGBA")
        whole.alpha_composite(
            piece.resize(size, Image.Resampling.LANCZOS),
            (round(wide * p["left"] / 100), round(TALL * p["top"] / 100)),
        )
    return whole


def cut_out(picture: Image.Image, middle: float, top: float, bottom: float, shape=SHAPE):
    high = (bottom - top) / 100 * TALL
    wide = high * shape[0] / shape[1]
    left = min(max(0, middle / 100 * TALL - wide / 2), picture.width - wide)
    box = (left, top / 100 * TALL, left + wide, bottom / 100 * TALL)
    return picture.resize(shape, Image.Resampling.LANCZOS, box)


def place(chapter: str, shape=SHAPE):
    """Its sky and its land, apart."""
    land, sky, top, bottom = PLACES[chapter]
    return (
        cut_out(layer(f"trail-{chapter}-far"), sky, top, bottom, shape),
        cut_out(layer(f"trail-{chapter}-ground"), land, top, bottom, shape),
    )


def island(shape=SHAPE):
    world = Image.open(STORY / "world/painted/world-large.webp").convert("RGB")
    left, top, right, bottom = ISLAND
    high = bottom - top
    wide = high * shape[0] / shape[1]
    middle = (left + right) / 2
    left = max(0, middle - wide / 2)
    return world.resize(shape, Image.Resampling.LANCZOS, (left, top, left + wide, bottom))


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for chapter in PLACES:
        sky, land = place(chapter)
        sky.alpha_composite(land)
        save(f"place-{chapter}", sky)
    save("place-done", island())


def save(name: str, picture: Image.Image) -> None:
    out = OUT / f"{name}.webp"
    picture.convert("RGB").save(out, quality=84, method=6)
    print(f"{out.name}: {out.stat().st_size} bytes")


if __name__ == "__main__":
    main()
