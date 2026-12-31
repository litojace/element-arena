"""Makes the game's other recorded sounds: a sheet each for the fight, the
menus and every boss, in apps/client/src/sounds/game/.

  python3 scripts/sounds/bake-game.py <downloads> [--listen <folder>] [sheet...]

<downloads>: the recordings, laid out as game_sheets/recordings.py says.
--listen also saves every clip as a WAV."""
import argparse
import copy
import importlib
import os
import tempfile

from skill_sheet import RNG
from sound_cut import Cutter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../apps/client/src/sounds/game")
SHEETS = ["fight", "courts", "match", "menus", "pitch", "fishing", "cragmuff", "snoozaku", "twins", "tidelotl", "inkpurr", "prismell", "lumiwick"]
# Where in the kit's noise a sheet begins (0: at its start). A sheet's noise is
# then its own, whichever sheets are baked with it, and new clips at its end
# leave the ones before them to the sample. These are the takes the owner
# approved: another number is another take.
NOISE_FROM = {
    "menus": 90627,
    "snoozaku": 581869,
    "inkpurr": 495382,
    "prismell": 714815,
    "lumiwick": 714815,
}

if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("downloads")
    args.add_argument("--listen")
    args.add_argument("sheets", nargs="*", default=SHEETS)
    asked = args.parse_args()
    cut = Cutter(asked.downloads, tempfile.gettempdir())
    start = copy.deepcopy(RNG.bit_generator.state)
    for name in asked.sheets:
        RNG.bit_generator.state = copy.deepcopy(start)
        RNG.bit_generator.advance(NOISE_FROM.get(name, 0))
        sheet = importlib.import_module(f"game_sheets.{name}").make(cut)
        sheet.save(OUT, asked.listen, script="bake-game.py")
