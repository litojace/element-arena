"""Opens the story comic's Blender kit (scripts/comic-blender, and through it
scripts/trail-blender): its ship, materials, pen, light and dawn are used as
they are, so the front door and the story's chapter 4 show one airship.
Import this before any of them."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
COMIC = os.environ.get("COMIC_KIT") or os.path.join(HERE, "..", "comic-blender")
sys.path.insert(1, COMIC)
import trailkit  # noqa: E402,F401
