"""Opens the trail maps' own kit (scripts/trail-blender) to the comic's
scripts: its shapes, materials, sun, pen and brush are used as they are, so a
panel and its map are one world. Import this before any of them."""
import os
import sys

sys.path.insert(1, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "trail-blender"))
