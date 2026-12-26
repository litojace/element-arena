"""Makes the sounds of an Instagram Reel, a WAV each, to mix under its song.

  python3 scripts/sounds/bake-reel.py <downloads> <out> [reel...]

<downloads>: the recordings, laid out as skill_sheets/recordings.py says.
They are not the game's: nothing in apps/ plays them."""
import argparse
import importlib
import tempfile

from sound_cut import Cutter

REELS = ["new_year"]

if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("downloads")
    args.add_argument("out")
    args.add_argument("reels", nargs="*", default=REELS)
    asked = args.parse_args()
    cut = Cutter(asked.downloads, tempfile.gettempdir())
    for reel in asked.reels:
        sheet = importlib.import_module(f"reel_sheets.{reel}").make(cut)
        sheet.listen(asked.out)
        for name, clip in sheet.clips.items():
            loop = ", loops" if clip.get("loop") else ""
            print(f"{name}: {clip['length']:.2f} s, loudest 50 ms {clip['db']:.1f} dBFS on a phone{loop}")
