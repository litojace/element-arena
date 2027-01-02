"""The painting as one picture, for scripts/import-loading-art.py to take into
the game (README.md here).

  python spire_loading/to_png.py <work folder> <out folder>
"""
import os
import sys

from PIL import Image

SCENE = "calm-spire-road"  # its id in apps/client/src/loading-art.ts
SIZE = (1536, 1024)


def main():
    work, out = sys.argv[1:3]
    whole = Image.open(os.path.join(work, "panel-far.png")).convert("RGBA")
    whole.alpha_composite(Image.open(os.path.join(work, "panel-mid.png")).convert("RGBA"))
    os.makedirs(out, exist_ok=True)
    whole.convert("RGB").resize(SIZE, Image.LANCZOS).save(os.path.join(out, SCENE + ".png"))


if __name__ == "__main__":
    main()
