"""Packs the wash's drawings on one sheet with its map, as the breaker's are
(shallows_water/sheet.py).

  python3 -m song_wash.sheet <work folder> [--low]   (from scripts/comic-blender)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import numpy as np  # noqa: E402

from shallows_water import brush, sheet  # noqa: E402
from song_wash import stage  # noqa: E402


def main():
    o, meta = sheet.options()
    scale = stage.LOW_SCALE if o.low else stage.SCALE
    x0, _, r0, _ = meta["window"]

    def picture_of(_, t):
        render = np.load(os.path.join(o.work, sheet.name_of(stage.DRAWN[t]) + "-light.npy"))
        # No pen: white foam on blue water and on sand needs no line.
        return sheet.small(brush.painted(render, meta["scale"], pen=0), scale / meta["scale"])

    sheet.packed("song-wash" + ("-low" if o.low else ""), stage.CLIPS, picture_of,
                 (x0 - stage.MIDDLE, r0 - stage.EDGE_ROW), scale, stage.STILL, o.quality)


if __name__ == "__main__":
    main()
