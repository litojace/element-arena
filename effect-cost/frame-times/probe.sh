#!/usr/bin/env bash
# probe.sh BEFORE AFTER OUT RUNS "LEVELS" SQUADS… : every live frame of the taped fight, script, paint and rest apart
# (probe-spec.py), waiting for the paint and not. Keep the machine idle.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); before=$(realpath "$1"); after=$(realpath "$2"); mkdir -p "$3"; out=$(realpath "$3"); runs=$4; levels=$5; shift 5
export PW_CHROMIUM=${PW_CHROMIUM:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome} PERF_GPU=1 PERF_SECONDS=12
servers=(); clean() { rm -f "$before"/tests/visual/zz-probe-*.spec.ts "$after"/tests/visual/zz-probe-*.spec.ts; for p in "${servers[@]}"; do kill -- "-$p" 2>/dev/null || true; done; }; trap clean EXIT
port=4191
for tree in "$before" "$after"; do
  for sync in 0 1; do s=$tree/tests/visual/zz-probe-$sync.spec.ts; python3 "$here/countdown-spec.py" "$tree/tests/visual/battle-performance.spec.ts" "$s"; PROBE_SYNC=$sync python3 "$here/probe-spec.py" "$s"; done
  (cd "$tree"; VISUAL_PORT=$port exec setsid npx vite --config tests/visual/vite.config.ts > "$out/vite-$port.log" 2>&1) & servers+=($!); port=$((port + 1))
done
sleep 15
for run in $(seq "$runs"); do for level in $levels; do for squad in "$@"; do for sync in 0 1; do for side in $([ $((run % 2)) = 1 ] && echo before after || echo after before); do
  tree=$before; port=4191; [ $side = before ] || { tree=$after; port=4192; }; n=$side-$level-${squad%%,*}-sync$sync-$run; code=0
  (cd "$tree"; VISUAL_PORT=$port PERF_QUALITY=$level PERF_HEROES=$squad PROBE_OUT=$out/$n.json npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-probe-$sync.spec.ts -g pvp4 --trace off --workers=1 --reporter=line) > "$out/$n.log" 2>&1 || code=$?
  echo "$n exit $code"
done; done; done; done; done
