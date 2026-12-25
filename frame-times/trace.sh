#!/usr/bin/env bash
# trace.sh OUT_DIR RUNS LEVEL SQUAD TREE...: the browser's trace of the taped fight in each checkout, in turn. Then trace.py.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; out=$(realpath "$1"); runs=$2 level=$3 squad=$4; shift 4; trees=("$@")
export PW_CHROMIUM=${PW_CHROMIUM:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome} PERF_GPU=1 PERF_SECONDS=${PERF_SECONDS:-12}
spec=tests/visual/zz-trace.spec.ts; servers=(); last=${trees[-1]}
clean() { for t in "${trees[@]}"; do rm -f "$t/$spec"; done; for p in "${servers[@]}"; do kill -- "-$p" 2>/dev/null || true; done; }
trap clean EXIT
port=4191
for tree in "${trees[@]}"; do
  python3 "$here/trace-spec.py" "$last/tests/visual/battle-performance.spec.ts" "$tree/$spec"
  (cd "$tree"; VISUAL_PORT=$port exec setsid npx vite --config tests/visual/vite.config.ts > "$out/vite-$port.log" 2>&1) & servers+=($!); port=$((port + 1))
done
sleep 15
for run in $(seq "$runs"); do for turn in "${!trees[@]}"; do
  at=$(( (turn + run) % ${#trees[@]} )); tree=${trees[at]}; name=$(basename "$tree")-$level-${squad%%,*}-$run; code=0
  (cd "$tree"; TRACE_OUT="$out/$name.trace" VISUAL_PORT=$((4191 + at)) PERF_QUALITY=$level PERF_SQUAD=$squad npx playwright test --config tests/visual/playwright.config.ts $spec -g pvp4 --trace off --workers=1 --reporter=line) > "$out/$name.log" 2>&1 || code=$?
  echo "$name exit $code"
done; done
echo TRACE DONE
