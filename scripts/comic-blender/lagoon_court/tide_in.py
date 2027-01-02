"""How the tide comes in: over the far floor first, from the sides next, and up
to the sand hill's foot last. Ahead of it the sand turns dark and a little
glossy. Each step is a picture of its own, which the comic fades in after the
one before it (TIDE_IN in backdrops/shallows.ts); all of them together are the
whole water (tide.py) and the wet sand that shows over its edge.

  python3 -m lagoon_court.tide_in <work folder>   (from scripts/comic-blender,
                                                   after paint_scene.py --layers return; the
                                                   island is the one the game has)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import numpy as np  # noqa: E402
import made_from  # noqa: E402
from noise import mix, rgb, smooth  # noqa: E402
from PIL import Image  # noqa: E402

import world_noise as wn  # noqa: E402
from drifts import inside  # noqa: E402

from lagoon_court import island, wall  # noqa: E402
from lagoon_court.pictures import SCALE, TIDE, WATERS, WETS  # noqa: E402
from lagoon_court.views import PANEL  # noqa: E402

F = np.float32
# How far the tide still is from the hill at each step, and how softly it ends
# there: in lengths over the floor; below 0 it is up the hill's side.
WET = ((3.0, 2.4), (1.7, 1.3), (0.85, 0.85), (0.30, 0.55), (-0.13, 0.43), (-0.56, 0.30))
WATER = ((0.8, 1.5), None)   # (None: all the rest)
assert (len(WET), len(WATER)) == (WETS, WATERS), "a step without its picture, or a picture without its step"
CLIMBS = 6.5                 # lengths over the floor for each one it rises
DAMP, SHINE, MOST = "#57301f", "#e9a08f", 0.40  # warm dark sand, the evening in it, how much of it
DAMP_LEAF, LEAF = "#25231a", 0.5                 # what grows there, and how much less it darkens


def ground_seen():
    """The ground at each of the picture's points: its place, its height, how
    far outside the hill's foot. Where the hill hides the floor, the hill."""
    left, top, w, h = TIDE
    unit, row = np.meshgrid((np.arange(round(w * SCALE), dtype=F) + 0.5) / SCALE + left, (np.arange(round(h * SCALE), dtype=F) + 0.5) / SCALE + top)
    ground, height = island.ground(), np.full(unit.shape, -1, F)
    for level in np.arange(0.15, -0.032, -0.003, dtype=F):  # the nearest first
        x, y = (np.asarray(v, F) for v in PANEL.spot(unit, PANEL.away_at(row, level)))
        height = np.where((height <= -1) & (ground.heights(x, y) >= level), level, height)
    x, y = (np.asarray(v, F) for v in PANEL.spot(unit, PANEL.away_at(row, np.maximum(height, -0.03))))
    return x, y, ground.heights(x, y), -inside(island.bank()[0], x, y)


def part(im):
    """The floor's part of a whole frame's picture."""
    _, top, _, h = TIDE
    im = im.convert("RGBa").resize((round(3600 * SCALE), round(900 * SCALE)), Image.LANCZOS).convert("RGBA")
    return np.asarray(im, F)[round(top * SCALE):round((top + h) * SCALE)] / 255


def to_go(x, y, z, out):
    """How far the tide has to come to each point: in tongues, sooner along
    the lines drawn in the sand, and up the hill's side as it rises."""
    far = np.clip(out, 0, None)
    tongues = 1.45 * (wn.at(x, y, 1.1, 611, 4) - 0.5) + 0.22 * (wn.at(x, y, 0.28, 612, 3) - 0.5)
    worn = 0.045 * (wn.at(x, y, 0.45, 614, 4) - 0.5) * smooth(0, 0.03, z)
    return far + tongues * np.clip(far, 0, 1) - CLIMBS * np.clip(z - 0.006 + worn, 0, None) - 9 * np.clip(-0.003 - z, 0, 0.02)


def in_steps(whole, shares):
    """What each step adds, so that one laid over the other they are `whole`."""
    below = np.zeros_like(whole)
    for share in shares:
        here = np.maximum(whole * share, below)
        yield np.clip((here - below) / np.maximum(1 - below, 1e-3), 0, 1)
        below = here


def save(file, colour, alpha):
    picture = np.dstack([np.broadcast_to(colour, (*alpha.shape, 3)), alpha])
    Image.fromarray((np.clip(picture, 0, 1) * 255).round().astype(np.uint8), "RGBA").save(file)


def main(work):
    water = part(Image.open(os.path.join(work, "panel-return.png")))
    dry = part(Image.open(os.path.join(made_from.GAME, "shallows-island.webp")))
    x, y, z, out = ground_seen()
    s = to_go(x, y, z, out)
    come = lambda step: np.ones_like(s) if step is None else smooth(step[0], step[0] + step[1], s)
    # The reeds and the weed are darker than any sand. They only deepen a little,
    # in a dark of their own: left out, they would keep a pale rim of dry sand.
    sand = smooth(0.34, 0.46, dry[..., :3].mean(-1)).astype(F)
    shine = 0.55 * smooth(0.50, 0.72, wn.at(x / 3.5, y, 0.42, 613, 3)) * smooth(0, 0.5, out)
    wet = mix(rgb(DAMP_LEAF), mix(rgb(DAMP), rgb(SHINE), shine), sand)
    share = MOST * (LEAF + (1 - LEAF) * sand) * (y < wall.FOOT)
    for n, alpha in enumerate(in_steps(share, map(come, WET)), 1):
        save(os.path.join(work, f"panel-wet-{n}.png"), wet, alpha)
    for n, alpha in enumerate(in_steps(water[..., 3], map(come, WATER)), 1):
        save(os.path.join(work, f"panel-return-{n}.png"), water[..., :3], alpha)


if __name__ == "__main__":
    main(sys.argv[1])
