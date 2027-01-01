"""What stands in each picture of the Plaza: the whole ground, or one thing by
itself in the box the game draws it in."""
import plazakit  # noqa: F401
import sand

from . import (
    arch, bench, board, bush, cafe, floodlight, flowers, fountain, fences, garden, ground, lamp, pads, park, paths, photo_camera, pine, pitch, pond, pond_bed, pondside, pot, rig, river, rock, screens, square, stage, track, tree)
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
    flowers.park(where, wide)
    flowers.verge(where, wide)
    paths.pave(where, wide)
    square.pave(layout)
    track.lay(layout["track"])
    pitch.lay(layout)
    stage.lay(layout)
    pond.bank(layout["pond"])
    river.banks(wide)
    fences.stand(layout, wide)
    garden.plant(layout, wide)
    for at in layout["pads"]:
        pads.pad(at)


# What builds each kind of sprite, by the first word of its key.
BUILD = {
    "can": tree.canopy, "trunk": tree.trunk, "bush": bush.bush, "rock": rock.rock, "pine": pine.pine, "lamp": lamp.lamp, "bench": bench.bench,
    "map-board": board.board, "fountain-basin": fountain.basin, "fountain-tiers": fountain.tiers,
    "led-rig": rig.rig, "flood-mast": floodlight.floodlight, "scoreboard": screens.scoreboard, "footbridge": river.footbridge,
    "flower-arch": arch.arch, "dock": pondside.dock, "lily": pondside.lily, "reeds": pondside.reeds, "pond-water": pond_bed.bed, "rodrack": pondside.rodrack,
    "bucket": pondside.bucket, "tacklebox": pondside.tacklebox, "rowboat": pondside.rowboat,
    "park": park.park, "pot": pot.pot, "parasol": cafe.parasol, "truck": cafe.truck, "chalkboard": cafe.chalkboard,
    "leaderboard": screens.leaderboard, "gantry": screens.gantry, "photo-camera": photo_camera.photo_camera,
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
