"""The pictures PLAY's story card shows
(apps/client/src/story/intro/chapter-window.ts), cut from the comics' own
painted scenery: <chapter>-scene.webp, far and near together, behind the
chapter's two leads. The Lobby's card has its own (places.py).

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


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for chapter, layers in LAYERS.items():
        paint(chapter, layers)


if __name__ == "__main__":
    main()
