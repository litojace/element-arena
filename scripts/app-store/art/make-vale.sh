#!/usr/bin/env bash
# Renders Stonewool Vale by day for the story's App Store shot (story-shot.ts)
# into vale-day.webp: the comic's own modeled place (scripts/comic-blender/
# trails_end) at the iPad picture's full height, its layers in one picture.
#
#   PYTHON=<venv>/bin/python scripts/app-store/art/make-vale.sh <work folder>
#
# The Python needs bpy, numpy, scipy, pillow and opencv (docs/story/blender-scene/
# HANDOVER.md). About 15 minutes on 4 CPUs.
set -euo pipefail
work=$(realpath -m "${1:?usage: make-vale.sh <work folder>}")
here=$(cd "$(dirname "$0")" && pwd)
python=${PYTHON:-python3}
export PYTHONDONTWRITEBYTECODE=1
cd "$here/../../comic-blender"

# The part of the frame (3,600 by 900 units) the two pictures show between them.
left=800 right=2900
render() {
  "$python" render.py "$work" trails_end "$1" --scale 2.3 --samples 40 --window "$left,$right,0,$2"
}
render far 900
render mid 900
render cumulus 450
"$python" paint_scene.py "$work" trails_end --layers far,cumulus,mid
"$python" - "$work" "$here/vale-day.webp" <<'PY'
import sys
from PIL import Image

work, out = sys.argv[1:]
picture = Image.open(f"{work}/panel-far.png").convert("RGBA")
for layer in ("cumulus", "mid"):
    picture.alpha_composite(Image.open(f"{work}/panel-{layer}.png").convert("RGBA"))
picture.convert("RGB").save(out, quality=84, method=6)
print("wrote", out, picture.size)
PY
