"""The pictures the Lobby's story card and PLAY's story card show
(apps/client/src/story/intro/chapter-window.ts), cut from the comics' own
painted scenery:

- night.webp: the premiere's sky, behind the lamps on the Lobby's card.
- <chapter>-scene.webp: far and near together, behind the chapter's two leads
  on PLAY's mode screen.

A new chapter: its line below, then `python3 scripts/story-windows/paint.py`.
A chapter whose scenery isn't in this checkout yet is passed over.
tests/unit/story-now.test.ts fails on a chapter without its picture.
"""

from pathlib import Path

from PIL import Image

CLIENT = Path(__file__).resolve().parents[2] / "apps/client/src/story"
SCENERY = CLIENT / "comic/scenery/painted"
OUT = CLIENT / "intro/painted"

# Each chapter's layers, far to near.
LAYERS = {
    "c1": ["vale-far", "vale-mid"],
    "c2": ["shallows-far", "shallows-wide"],
    "c3": ["gardens-far", "gardens-wide"],
    "c4": ["heights-sky", "heights-field"],
    "c5": ["promenade-far", "promenade-wide"],
    "c6": ["peaks-far", "peaks-mid"],
    "c7": ["coilworks-sky", "coilworks-street"],
    "finale": ["roots-hall", "roots-seven-lights"],
}
# The piece of hum-sky.webp with stars and no thread of light, and its size
# on the card (86 by 50 units, up to 4 pixels each).
NIGHT_CUT = (700, 60, 1732, 660)
NIGHT = (344, 200)
SCENE = (960, 480)


def middle(picture: Image.Image, shape: tuple[int, int]) -> Image.Image:
    """The picture's middle in this shape, its whole height kept."""
    wide = round(picture.height * shape[0] / shape[1])
    left = (picture.width - wide) // 2
    cut = picture.crop((left, 0, left + wide, picture.height))
    return cut.resize(shape, Image.Resampling.LANCZOS)


def save(name: str, picture: Image.Image) -> None:
    out = OUT / f"{name}.webp"
    picture.convert("RGB").save(out, quality=82, method=6)
    print(f"{out.name}: {out.stat().st_size} bytes")


def paint(chapter: str, layers: list[str]) -> None:
    files = [SCENERY / f"{name}.webp" for name in layers]
    missing = [f.name for f in files if not f.exists()]
    if missing:
        print(f"{chapter}: passed over, no {', '.join(missing)} here")
        return
    far, *nearer = (Image.open(f).convert("RGBA") for f in files)
    scene = far.copy()
    for layer in nearer:
        # (Soft light is kept at half the scene's size.)
        scene.alpha_composite(layer.resize(scene.size, Image.Resampling.BILINEAR))
    save(f"{chapter}-scene", middle(scene, SCENE))


def paint_night() -> None:
    sky = Image.open(SCENERY / "hum-sky.webp").crop(NIGHT_CUT)
    save("night", sky.resize(NIGHT, Image.Resampling.LANCZOS))


OUT.mkdir(parents=True, exist_ok=True)
paint_night()
for chapter, layers in LAYERS.items():
    paint(chapter, layers)
