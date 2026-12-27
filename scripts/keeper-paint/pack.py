"""Pack the Keepers' painted pictures smaller, every pixel kept.

    python3 scripts/keeper-paint/pack.py            # every Keeper
    python3 scripts/keeper-paint/pack.py cragmuff   # only these

The browser writes a lossless WebP quickly, not tightly; this writes the same
pixels again at the encoder's hardest setting (about 12 s a picture). It
leaves a picture alone when that isn't smaller, stops if one pixel would
differ, and notes the sizes in the Keeper's painted/<keeper>.inputs.json:
tests/unit/keeper-art.test.ts fails for a picture painted and not packed.
paint.spec.ts runs it after painting. Needs Pillow, as scripts/readme/to-webp.py.
"""
import io
import json
import sys
from pathlib import Path

from PIL import Image

PAINTED = Path(__file__).parents[2] / "apps/client/src/story/keeper-art/painted"


def pixels(data):
    return Image.open(io.BytesIO(data)).convert("RGBA")


def packed(data, name):
    """`data`'s picture at the encoder's hardest, or `data` if that is no smaller."""
    picture = pixels(data)
    out = io.BytesIO()
    # exact: the colour under a clear pixel is kept too.
    picture.save(out, "WEBP", lossless=True, quality=100, method=6, exact=True)
    if pixels(out.getvalue()).tobytes() != picture.tobytes():
        raise SystemExit(f"{name}: packing changed a pixel, left as it was")
    return min(data, out.getvalue(), key=len)


def pack_keeper(note_file):
    """Pack one Keeper's pictures and note their sizes."""
    keeper = note_file.name.removesuffix(".inputs.json")
    count = json.loads((PAINTED / f"{keeper}.json").read_text())["pictures"]
    sizes = []
    for n in range(count):
        file = PAINTED / f"{keeper}-{n}.webp"
        before = file.read_bytes()
        after = packed(before, file.name)
        file.write_bytes(after)
        sizes.append(len(after))
        print(f"{file.name}: {len(before) // 1000} KB to {len(after) // 1000} KB")
    note = json.loads(note_file.read_text())
    # As JSON.stringify writes it, so the file reads the same from either script.
    text = json.dumps({**note, "packed": sizes}, separators=(",", ":"))
    note_file.write_text(text + "\n")


def main(names):
    for note_file in sorted(PAINTED.glob("*.inputs.json")):
        if not names or note_file.name.removesuffix(".inputs.json") in names:
            pack_keeper(note_file)


if __name__ == "__main__":
    main(sys.argv[1:])
