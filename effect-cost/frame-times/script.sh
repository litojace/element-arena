#!/usr/bin/env bash
# script.sh BEFORE_TREE AFTER_TREE OUT_DIR [RUNS] [LEVELS] [SQUADS...]: where the script's time goes and what it allocates,
# in the same fight as frame-times.sh plays. Then: python3 script.py OUT_DIR
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); before=$(realpath "$1"); after=$(realpath "$2"); mkdir -p "$3"; out=$(realpath "$3")
runs=${4:-3}; levels=${5:-low high}; shift $(( $# < 5 ? $# : 5 )); squads=("$@")
export PW_CHROMIUM=${PW_CHROMIUM:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome} PERF_GPU=1 PERF_SECONDS=${PERF_SECONDS:-12}
spec=tests/visual/zz-script.spec.ts; servers=()
clean() { rm -f "$before/$spec" "$after/$spec"; for p in "${servers[@]}"; do kill -- "-$p" 2>/dev/null || true; done; }
trap clean EXIT
port=4191
for tree in "$before" "$after"; do
  python3 "$here/script-spec.py" "$after/tests/visual/battle-performance.spec.ts" "$tree/$spec"
  (cd "$tree"; VISUAL_PORT=$port exec setsid npx vite --config tests/visual/vite.config.ts > "$out/vite-$port.log" 2>&1) & servers+=($!); port=$((port + 1))
done
sleep 15
for run in $(seq "$runs"); do for level in $levels; do for squad in "${squads[@]}"; do for kind in ${KINDS:-cpu heap}; do [ $kind = heap ] && [ $run != 1 ] && continue
 for side in before after; do tree=$before; port=4191; [ $side = before ] || { tree=$after; port=4192; }; code=0
  (cd "$tree"; PROFILE=$kind PROFILE_OUT="$out/$side-$level-${squad%%,*}-$run.$kind.json" VISUAL_PORT=$port PERF_QUALITY=$level PERF_SQUAD=$squad npx playwright test --config tests/visual/playwright.config.ts $spec -g pvp4 --trace off --workers=1 --reporter=line) > "$out/$side-$level-${squad%%,*}-$run-$kind.log" 2>&1 || code=$?
  echo "$side $level $squad $kind run $run exit $code"
done; done; done; done; done
