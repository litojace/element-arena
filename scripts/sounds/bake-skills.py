"""Makes the champions' recorded skill sounds: one sheet each, and the list
of its clips, in apps/client/src/sounds/skills/.

  python3 scripts/sounds/bake-skills.py <downloads> [--listen <folder>] [champion...]

<downloads>: the recordings, laid out as skill_sheets/recordings.py says.
--listen also saves every clip as a WAV."""
import argparse
import importlib
import os
import tempfile

from sound_cut import Cutter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../apps/client/src/sounds/skills")
CHAMPIONS = [
    "voltkit", "pyranda", "mossloth",
    "cindrake", "tidefin", "coilemur", "glacelle",
    "sunbara", "astrabun", "wombolder", "shadopus",
    "auralynx", "lumoth", "mystowl", "terradon",
    "duskveil", "halcyra", "pangrove",
]

if __name__ == "__main__":
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("downloads")
    args.add_argument("--listen")
    args.add_argument("champions", nargs="*", default=CHAMPIONS)
    asked = args.parse_args()
    cut = Cutter(asked.downloads, tempfile.gettempdir())
    for champion in asked.champions:
        sheet = importlib.import_module(f"skill_sheets.{champion}").make(cut)
        sheet.save(OUT, asked.listen)
