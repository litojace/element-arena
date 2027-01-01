"""Opens the kits the Plaza is built with: the courts' (scripts/court-blender:
the game's camera, the ground, the painter's passes) and, through it, the
trail maps' and the comic's. Import this before any of them."""
import os
import sys

sys.path.insert(1, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "court-blender"))
import courtkit  # noqa: E402,F401
