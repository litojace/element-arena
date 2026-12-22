#!/bin/bash
S=$(dirname "$(readlink -f "$0")"); for n in 1 2 3 4; do (cd $S/wt$n && VISUAL_PORT=$((4200+n)) exec npx vite --config tests/visual/vite.config.ts > $S/vite$n.log 2>&1) & done; wait
