"""
What a skill's tile is compared with: a square cut from a film of the fight
(scripts/ult-video, EVERY=2, SHOTS=1).

  strip:  fight-crop.py <kit dir> <champion> <out.png>
          seven frames after every cast, each with its frame number.
  look:   fight-crop.py <kit dir> <champion> <out.png> <frame>
          one whole frame, half its size: read the thing's place off it, x 2.
  crop:   fight-crop.py <kit dir> <champion> <ability id> <frame> <x> <y> <size>
          <size> px round (<x>, <y>) of the full frame, kept in
          docs/rites-2-0/fight/<ability id>.webp for tile-sheet.mts.
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parents[2] / "docs/rites-2-0/fight"
AFTER = [1, 2, 4, 6, 9, 13, 18]


def frame(kit, champion, number):
    return Image.open(
        Path(kit) / f"{champion}-frames" / f"{int(number):04d}.png"
    ).convert("RGB")


def strip(kit, champion, out):
    film = json.loads((Path(kit) / f"{champion}-casts.json").read_text())
    casts = film["casts"]
    sheet = Image.new("RGB", (len(AFTER) * 300, len(casts) * 200))
    for row, cast in enumerate(casts):
        for column, after in enumerate(AFTER):
            number = cast["frame"] // film["every"] + after
            try:
                shot = frame(kit, champion, number)
            except FileNotFoundError:
                continue
            wide, high = shot.size
            shot = shot.crop((0, int(high * 0.1), int(wide * 0.62), int(high * 0.92)))
            shot = shot.resize((298, 198), Image.LANCZOS)
            ImageDraw.Draw(shot).text((3, 3), f"{cast['abilityId']} {number}", fill="red")
            sheet.paste(shot, (column * 300, row * 200))
    sheet.save(out)


def crop(kit, champion, ability, number, x, y, size):
    x, y, half = int(x), int(y), int(size) // 2
    shot = frame(kit, champion, number).crop((x - half, y - half, x + half, y + half))
    HERE.mkdir(parents=True, exist_ok=True)
    shot.resize((512, 512), Image.LANCZOS).save(HERE / f"{ability}.webp", quality=86)


_, *args = sys.argv
if len(args) == 3:
    strip(*args)
elif len(args) == 4:
    shot = frame(args[0], args[1], args[3])
    shot.resize((shot.width // 2, shot.height // 2), Image.LANCZOS).save(args[2])
elif len(args) == 7:
    crop(*args)
else:
    sys.exit(__doc__)
