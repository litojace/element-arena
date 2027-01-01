"""What stands in each picture of the Plaza: the whole ground, or one thing by
itself in the box the game draws it in."""
import plazakit  # noqa: F401
import sand

from . import (
    bench, board, bush, floodlight, flowers, fountain, ground, lamp, pads, paths, pine, pitch, pond, rig, rock, screens, square, stage, track, tree)
from .house.build import house
from .hurdle import hurdle
from .where import Map


def the_ground(layout, window, step):
    """Everything flat, and the pond's bank, over a window of the map (px)."""
    x0, x1, y0, y1 = window
    wide = (x0 - 30, x1 + 30, y0 - 30, y1 + 40)
    where = Map(layout)
    sand.lay(lambda x, y: ground.lie(x, y, where), wide, step)
    ground.blades(where, wide)
    flowers.scatter(where, wide)
    paths.pave(where, wide)
    square.pave(layout)
    track.lay(layout["track"])
    pitch.lay(layout)
    stage.lay(layout)
    pond.bank(layout["pond"])
    for at in layout["pads"]:
        pads.pad(at)


# What builds each kind of sprite, by the first word of its key.
BUILD = {
    "can": tree.canopy, "trunk": tree.trunk, "bush": bush.bush, "rock": rock.rock, "pine": pine.pine, "lamp": lamp.lamp, "bench": bench.bench,
    "map-board": board.board, "fountain-basin": fountain.basin, "fountain-tiers": fountain.tiers,
    "led-rig": rig.rig, "flood-mast": floodlight.floodlight, "scoreboard": screens.scoreboard,
}


def one_thing(key, layout):
    """A thing alone, its anchor at the origin."""
    kind = key.split(":")[0]
    if kind == "house":   # its windows are where the game lights them
        return house(key, layout["sprites"][key])
    if kind == "hurdle":
        return hurdle(layout["sprites"][key])
    if kind not in BUILD:
        raise SystemExit(f"scene.py: nothing here builds the sprite {key!r}; known: house, hurdle, {', '.join(sorted(BUILD))}")
    BUILD[kind](key)
