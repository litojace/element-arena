"""The pictures the story's card and PLAY's story card show for a chapter
(apps/client/src/story/intro/chapter-window.ts), cut from its comic's own
painted scenery:

- <chapter>-sky.webp: the far layer's middle, behind the lead's face on the
  Lobby's small card.
- <chapter>-scene.webp: far and near together, behind the two leads on PLAY's
  mode screen.

A new chapter: its line below, then `python3 scripts/story-windows/paint.py`.
A chapter whose scenery isn't in this checkout yet is passed over.
tests/unit/story-now.test.ts fails on a chapter without its pictures.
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
    "c4": ["heights-sky"],
    "c5": ["promenade-far", "promenade-wide"],
    "c6": ["peaks-far"],
    "c7": ["coilworks-sky"],
}
SKY = (240, 240)
SCENE = (960, 480)


def middle(picture: Image.Image, shape: tuple[int, int]) -> Image.Image:
    """The picture's middle in this shape, its whole height kept."""
    wide = round(picture.height * shape[0] / shape[1])
    left = (picture.width - wide) // 2
    cut = picture.crop((left, 0, left + wide, picture.height))
    return cut.resize(shape, Image.Resampling.LANCZOS)


def paint(chapter: str, layers: list[str]) -> None:
    files = [SCENERY / f"{name}.webp" for name in layers]
    missing = [f.name for f in files if not f.exists()]
    if missing:
        print(f"{chapter}: passed over, no {', '.join(missing)} here")
        return
    far, *nearer = (Image.open(f).convert("RGBA") for f in files)
    scene = far.copy()
    for layer in nearer:
        scene.alpha_composite(layer)
    for name, picture, shape in (("sky", far, SKY), ("scene", scene, SCENE)):
        out = OUT / f"{chapter}-{name}.webp"
        middle(picture, shape).convert("RGB").save(out, quality=82, method=6)
        print(f"{out.name}: {out.stat().st_size} bytes")


OUT.mkdir(parents=True, exist_ok=True)
for chapter, layers in LAYERS.items():
    paint(chapter, layers)
