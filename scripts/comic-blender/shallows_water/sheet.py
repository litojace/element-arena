"""Packs the painted drawings on one sheet and writes down where each lies:
what the game plays (apps/client/src/story/comic/water/).

  python -m shallows_water.sheet <work folder> [--low]   (from scripts/comic-blender)

Which water it is, the work folder says (render_drawings.py).
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import numpy as np  # noqa: E402
from scipy.interpolate import PchipInterpolator  # noqa: E402

from drawn_sheet import MARGIN, WIDE, laid, save, small, tiled, trimmed  # noqa: E402
from shallows_water import breaker, brush, footing, ground, stage  # noqa: E402
from shallows_water.drawings import WATERS  # noqa: E402

F = np.float32
# The pictures of the ground: who paints each, and its first row.
STRIPS = {**{name: (paint, ground.ROWS[0]) for name, paint in ground.PAINTED.items()},
          "swell_foot": (footing.swell, footing.SWELL[1][0]), "puddle": (footing.puddle, footing.PUDDLE[1][0])}
STEP = 60  # ms from one written place of a strip to the next


def name_of(t):
    return f"t{t:+05d}"


def way_of(strip):
    """Where a strip is, how much of it shows and how wide it has spread,
    [ms, left, share, spread] every STEP ms, its speed never jumping."""
    at, left, share, spread = np.array([(*w, 1)[:4] for w in strip.way], float).T
    # (Where a loop begins again is a moment of its own.)
    moments = np.unique([*np.arange(at[0], at[-1], STEP), at[-1], *([] if strip.loops_from is None else [strip.loops_from])])
    return [[round(float(t)), round(float(x), 1), round(float(k), 3), round(float(w), 3)]
            for t, x, k, w in zip(moments, PchipInterpolator(at, left)(moments), np.interp(moments, at, share), PchipInterpolator(at, spread)(moments))]


def strips(all_, scale, first_row):
    """The ground's strips one under the other, and the map of each, the
    first at `first_row` of the sheet."""
    pictures, notes = [np.zeros((0, WIDE, 4), F)], []
    for strip in all_:
        paint, top = STRIPS[strip.name]
        picture = paint(scale)
        h, w = picture.shape[:2]
        whole = np.zeros((h + 2 * MARGIN, WIDE, 4), F)
        whole[MARGIN:MARGIN + h, :w] = picture
        notes.append(dict(sy=first_row + sum(map(len, pictures)) + MARGIN, w=w, h=h, scale=scale, top=top, loopsFrom=strip.loops_from, way=way_of(strip)))
        pictures.append(whole)
    return np.concatenate(pictures), notes


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--low", action="store_true", help="the sheet of a phone on Low graphics")
    a.add_argument("--quality", type=int, default=74)
    o = a.parse_args()
    with open(os.path.join(o.work, "meta.json")) as f:
        meta = json.load(f)
    water = WATERS[meta["water"]]
    scale, ground_scale = water.low_scale if o.low else water.scale
    x0, _, r0, _ = meta["window"]
    origin_unit, origin_row = water.origin or stage.PANEL.seen(*stage.HIT, 0.0)[:2]
    tiles, clips = [], []
    for it in water.clips:
        drawings = []
        for t in it.low if o.low else it.at:
            film = float(breaker.film(t / 1000)) if it.front else 0.0
            render = np.load(os.path.join(o.work, name_of(t) + "-light.npy"))
            picture = small(brush.painted(render, meta["scale"], film), scale / meta["scale"])
            cut, (left, top) = trimmed(picture)
            held, runs = tiled(cut)
            drawings.append(dict(at=t, left=round(float(left / scale + x0 - origin_unit), 2), top=round(float(top / scale + r0 - origin_row), 2),
                                 w=cut.shape[1], h=cut.shape[0],
                                 tile=sum(map(len, tiles)), runs=runs))
            tiles.append(held)
        clips.append(dict(front=it.front, until=it.until, glides=it.glides, meltsFrom=it.melts_from, loopsFrom=it.loops_from, drawings=drawings))
    sheet = laid(np.concatenate(tiles))
    on_ground, ground_notes = strips(water.strips, ground_scale, sheet.shape[0])
    sheet = np.concatenate([sheet, on_ground])
    name = meta["water"] + ("-low" if o.low else "")
    size = save(name, sheet, dict(scale=scale, still=water.still, ground=ground_notes, clips=clips), o.quality)
    notes = [d for c in clips for d in c["drawings"]]
    print(f"{name}: {len(notes)} drawings and {len(ground_notes)} strips, {size}")


if __name__ == "__main__":
    main()
