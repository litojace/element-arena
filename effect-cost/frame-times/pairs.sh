#!/usr/bin/env bash
# pairs.sh OUT_DIR SIDE_A SIDE_B NEW_DIR: runs of a three-way measurement as a before and an after, for the tables.
set -euo pipefail
mkdir -p "$4"
for side in "$2:before" "$3:after"; do for f in "$1/${side%%:*}"-*.log; do cp "$f" "$4/${side##*:}-${f#"$1/${side%%:*}-"}"; done; done
