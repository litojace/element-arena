"""Opens the story's own kit to the courts (scripts/trail-blender and
scripts/comic-blender): its materials, pen, brush and world noise are used as
they are, so a court and the story are one world. Import this first."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
for folder in ("trail-blender", "comic-blender"):
    sys.path.insert(1, os.path.join(HERE, "..", folder))
