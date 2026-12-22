"""Makes the game's other recorded sounds: a sheet each for the fight, the
menus and every boss, in apps/client/src/sounds/game/.

  python3 scripts/sounds/bake-game.py <downloads> [--listen <folder>] [sheet...]

<downloads>: the recordings, laid out as game_sheets/recordings.py says.
--listen also saves every clip as a WAV."""
import argparse
import importlib
import os
import tempfile

from sound_cut import Cutter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../apps/client/src/sounds/game")
SHEETS = ["fight", "menus", "cragmuff", "snoozaku", "twins", "tidelotl", "inkpurr", "prismell", "lumiwick"]

if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("downloads")
    args.add_argument("--listen")
    args.add_argument("sheets", nargs="*", default=SHEETS)
    asked = args.parse_args()
    cut = Cutter(asked.downloads, tempfile.gettempdir())
    for name in asked.sheets:
        sheet = importlib.import_module(f"game_sheets.{name}").make(cut)
        sheet.save(OUT, asked.listen, script="bake-game.py")
