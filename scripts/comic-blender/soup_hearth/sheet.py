"""Packs the hearth's fire and the soup's steam, each on a sheet with its map,
as the sea's waves are (shallows_water/sheet.py): first for High and Medium,
then smaller for a phone on Low graphics.

  python3 -m soup_hearth.sheet [fire] [steam]   (from scripts/comic-blender)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401

from shallows_water import sheet  # noqa: E402
from shallows_water.drawings import Clip  # noqa: E402
from soup_hearth import flames, steam  # noqa: E402

MIDDLE = 1800  # of the frame: a panel's own middle, so the map counts from there, and up from its foot
FOOT = 900
# Each: who draws it, where its round begins again and ends, whether a drawing
# melts into the next (soft steam does, a flame's clean edge doesn't), the one
# Reduce motion holds, and its scale on High and on Low.
SHEETS = {
    "hearth-fire": (flames, 0, flames.ROUND, False, 560, (0.9, 0.5)),
    "hearth-steam": (steam, steam.CALM, steam.ENDS, True, 1440, (0.6, 0.35)),
}


def main():
    for name, (painter, begins, ends, melts, still, scales) in SHEETS.items():
        if sys.argv[1:] and name.removeprefix("hearth-") not in sys.argv[1:]:
            continue
        place = painter.BOX[0] - MIDDLE, painter.BOX[1] - FOOT
        clip = Clip(at=painter.MOMENTS, low=painter.MOMENTS, until=ends, melts_from=0 if melts else None, loops_from=begins)
        for low, scale in zip(("", "-low"), scales):
            sheet.packed(name + low, (clip,), lambda _, t: painter.picture(t, scale), place, scale, still, 78)


if __name__ == "__main__":
    main()
