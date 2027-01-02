"""The world map at night. scripts/world-map-paint models, lights and paints it
with the map the player flies over (comic_night.py there; how to run it:
docs/story-world-map.md, "At night, for the comic"). Here is only what
made_from.py notes, so that the comic's goes stale when the map changes.
"""
import glob
import os

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
READS = (
    "scripts/spire-poster/model.py",
    *sorted(os.path.relpath(f, ROOT).replace(os.sep, "/") for f in glob.glob(os.path.join(ROOT, "scripts/world-map-paint/*.py"))),
)
PICTURES = dict.fromkeys(("map-night", "map-spire-light", "map-vale-light", "map-way-back"))
