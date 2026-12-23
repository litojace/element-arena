#!/usr/bin/env bash
# Frame work of four champions fighting at once, one checkout against another.
#   frame-times.sh BEFORE_TREE AFTER_TREE OUT_DIR [RUNS] [LEVELS] [SQUADS...]
# e.g. frame-times.sh ~/main ~/joined ./out 10 low auralynx,mystowl,glacelle,tidefin
# Each tree needs its own node_modules. Trees take turns, one run at a time:
# keep the machine idle. Then: python3 frame-times.py OUT_DIR
set -euo pipefail
before=$(realpath "$1"); after=$(realpath "$2"); mkdir -p "$3"; out=$(realpath "$3")
runs=${4:-10}; levels=${5:-high low}; shift $(( $# < 5 ? $# : 5 ))
squads=("$@"); [ ${#squads[@]} -gt 0 ] || squads=(tidefin,glacelle,halcyra,astrabun auralynx,mystowl,glacelle,tidefin)
export PW_CHROMIUM=${PW_CHROMIUM:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}
export PERF_GPU=1 PERF_SECONDS=${PERF_SECONDS:-12}
spec=tests/visual/zz-frame-times.spec.ts; servers=()
clean() { rm -f "$before/$spec" "$after/$spec"; for p in "${servers[@]}"; do kill -- "-$p" 2>/dev/null || true; done; }
trap clean EXIT
port=4191
for tree in "$before" "$after"; do
  # The suite's own spec, its "heavy" squad replaced by the one asked for.
  sed 's/process.env.PERF_SQUAD === "heavy"/process.env.PERF_HEROES/; s/? \["pyranda", "sunbara", "mystowl", "coilemur"\]/? process.env.PERF_HEROES.split(",")/' \
    "$tree/tests/visual/battle-performance.spec.ts" > "$tree/$spec"
  [ "$(grep -c PERF_HEROES "$tree/$spec")" = 2 ] || { echo "frame-times: the squad line of $tree/tests/visual/battle-performance.spec.ts has changed" >&2; exit 1; }
  (cd "$tree"; VISUAL_PORT=$port exec setsid npx vite --config tests/visual/vite.config.ts > "$out/vite-$port.log" 2>&1) & servers+=($!)
  port=$((port + 1))
done
sleep 15
for run in $(seq "$runs"); do for level in $levels; do for squad in "${squads[@]}"; do for side in before after; do
  tree=$before; port=4191; [ $side = before ] || { tree=$after; port=4192; }
  code=0; (cd "$tree"; VISUAL_PORT=$port PERF_QUALITY=$level PERF_HEROES=$squad npx playwright test --config tests/visual/playwright.config.ts $spec -g pvp4 --trace off --workers=1 --reporter=line) > "$out/$side-$level-${squad%%,*}-$run.log" 2>&1 || code=$?
  echo "$side $level $squad run $run exit $code"
done; done; done; done
