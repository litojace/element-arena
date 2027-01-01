#!/usr/bin/env bash
# Renders the places behind the App Store pictures at the pictures' own size,
# from the game's own modeled places, painted over with the game's own brush:
#
#   PYTHON=<venv>/bin/python scripts/app-store/art/make-backdrops.sh <work folder> [<name> ...]
#
# Each lands in <work folder>/<name>.png. The Python is make-vale.sh's.
set -euo pipefail
work=$(realpath -m "${1:?usage: make-backdrops.sh <work folder> [<name> ...]}")
shift
here=$(cd "$(dirname "$0")" && pwd)
python=${PYTHON:-python3}
export PYTHONDONTWRITEBYTECODE=1

# A Lobby den's whole room, in its drawing units (den-blender/room.py).
den() {
  local name=$1 window=-200,1800,-300,1000
  mkdir -p "$work/$name"
  (cd "$here/../../den-blender" &&
    "$python" "$here/whole_den.py" "$work/$name" "$name" --look="$window" --scale 1.6 --samples 16 &&
    "$python" paint_den.py "$work/$name" "$name" --look)
  cp "$work/$name/look.png" "$work/den-$name.png"
}

# The Coliseum's crowd is cut by what stands before it by day (arena/air.py
# BEHIND); in the evening the same stones stand there.
stands_in() {
  for file in "$work/arena"/panel-late-*; do
    [ -e "$file" ] && ln -sf "$file" "${file/panel-late/panel-day}"
  done
  return 0
}

# Layers of a comic's place, in its frame's 3,600 by 900 units.
comic() {
  local name=$1 place=$2 window=$3 layers=$4
  mkdir -p "$work/$name"
  (cd "$here/../../comic-blender" &&
    for layer in ${layers//,/ }; do
      "$python" "$here/wide_place.py" "$work/$name" "$place" "$layer" --scale 1.6 --samples 16 --window "$window"
    done &&
    stands_in &&
    "$python" paint_scene.py "$work/$name" "$place" --layers "$layers")
  "$python" "$here/flatten.py" "$work/$name.png" $(for l in ${layers//,/ }; do echo "$work/$name/panel-$l.png"; done)
}

# The welcome ship at dawn, over its sea of cloud (ship_scene.py lays it together).
ship() {
  mkdir -p "$work/ship"
  (cd "$here/../../.." && npx tsx "$here/ship-layout.mts" "$work/ship")
  "$python" "$here/ship_scene.py" "$work/ship" "$work/ship.png"
}

# Two places the game shows from above, seen from the floor (walk_in.py).
kitchen() {
  mkdir -p "$work/kitchen"
  (cd "$here/../../.." && npx tsx "$here/court-layout.mts" ember-forge "$work/kitchen")
  "$python" "$here/walk_in.py" kitchen "$work/kitchen" "$work/kitchen.png"
}
plaza() {
  mkdir -p "$work/plaza"
  (cd "$here/../../.." && npx tsx "$here/plaza-town.mts" "$work/plaza")
  "$python" "$here/walk_in.py" plaza "$work/plaza" "$work/plaza.png"
}

make() {
  case $1 in
    den-*) den "${1#den-}" ;;
    kitchen) kitchen ;;
    plaza) plaza ;;
    arena) comic arena arena 250,2250,-260,900 late,crowd ;;
    spire) comic spire spire_view 560,2560,-260,900 far,mid ;;
    ship) ship ;;
    *) echo "make-backdrops.sh: no backdrop \"$1\"" >&2; return 1 ;;
  esac
}

for name in "${@:-arena}"; do
  echo "== $name"
  make "$name"
done
