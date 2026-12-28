"""The painted posters as the pictures the game and the website ship
(docs/raid-boss-splash.md):

    python3 scripts/boss-posters/ship.py <painted folder> <boss> [<boss> ...]

Reads <boss>-<picture>.png (paint.ts) and writes raid-splash/ and the website's
boss card, each no heavier than its limit.
"""

import io
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SPLASH = ROOT / "apps/client/src/art/raid-splash"
SITE = ROOT / "apps/site/img/bosses"
SITE_SIZE = (400, 600)
# Each picture's end of its file name, its size and the most it may weigh, KB:
# no more than the heaviest of the set before these.
PICTURES = {
    "hero": ("", (1536, 1024), 350),
    "lower": ("-lower", (1536, 1024), 340),
    "portrait": ("-portrait", (600, 900), 100),
    "thumb": ("-thumb", (320, 213), 19),
    "mobile": ("-mobile", (1536, 1024), 297),
}
SITE_LIMIT = 40
QUALITIES = range(92, 59, -2)


def webp(image, limit, name):
    """The best quality that fits the limit."""
    for quality in QUALITIES:
        out = io.BytesIO()
        image.save(out, "WEBP", quality=quality, method=6)
        if out.tell() <= limit * 1024:
            print(f"{name}: {out.tell() / 1024:.0f} KB at quality {quality}")
            return out.getvalue()
    raise SystemExit(f"{name}: over {limit} KB even at quality {QUALITIES[-1]}")


def ship(folder, boss):
    for picture, (end, size, limit) in PICTURES.items():
        path = folder / f"{boss}-{picture}.png"
        if not path.exists():
            print(f"{path.name}: not painted, left as it is")
            continue
        image = Image.open(path).convert("RGB")
        if image.size != size:
            raise SystemExit(f"{path}: {image.size}, not {size}: paint it with SCALE=1")
        (SPLASH / f"{boss}{end}.webp").write_bytes(webp(image, limit, path.name))
        if picture == "portrait":
            card = image.resize(SITE_SIZE, Image.LANCZOS)
            (SITE / f"{boss}.webp").write_bytes(webp(card, SITE_LIMIT, f"site {boss}"))


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    for boss in sys.argv[2:]:
        ship(Path(sys.argv[1]), boss)
