"""Opens the kits the courts are built with: the trail maps' (scripts/
trail-blender: shapes, materials, sun, pen, brush) and the comic's noise that
belongs to the world (scripts/comic-blender). Import this before any of them."""
import os
import sys

_HERE = os.path.dirname(os.path.abspath(__file__))
for _kit in ("comic-blender", "trail-blender"):
    sys.path.insert(1, os.path.join(_HERE, "..", _kit))
