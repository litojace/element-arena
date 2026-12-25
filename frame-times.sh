#!/usr/bin/env bash
# Frame work of four champions fighting at once, one checkout against another.
#   frame-times.sh BEFORE_TREE AFTER_TREE OUT_DIR [RUNS] [LEVELS] [SQUADS...]
# A squad is four champions (NAME=a,b,c,d to call it NAME in the logs), "duel:" and four (the first two fight), or "raid:" and a boss's id.
# e.g. frame-times.sh ~/main ~/joined ./out 10 low auralynx,mystowl,glacelle,tidefin
# THIRD=TREE FOURTH=TREE: these checkouts take their turn too, as the sides "third" and
# "fourth"; pairs.sh then sets any two sides against each other for the tables.
# FROM=N: the first run's number, to add rounds to an OUT_DIR.
# Each tree needs its own node_modules. Trees take turns, one run at a time:
# keep the machine idle. Then: python3 frame-times.py OUT_DIR
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
before=$(realpath "$1"); after=$(realpath "$2"); mkdir -p "$3"; out=$(realpath "$3")
runs=${4:-10}; levels=${5:-high low}; shift $(( $# < 5 ? $# : 5 ))
squads=("$@"); [ ${#squads[@]} -gt 0 ] || squads=(tidefin,glacelle,halcyra,astrabun auralynx,mystowl,glacelle,tidefin)
export PW_CHROMIUM=${PW_CHROMIUM:-/opt/pw-browsers/chromium-1243/chrome-linux64/chrome}
export PERF_GPU=1 PERF_SECONDS=${PERF_SECONDS:-12}
grep -q __deliver "$after/tests/visual/battle-performance.spec.ts" || { echo "$after: its battle-performance.spec.ts has no fight on tape" >&2; exit 1; }
# What a squad says to play: four champions free for all; "duel:" and four, of whom the first two fight; or "raid:" and a boss.
play() {
  scene=pvp4 heroes=$1 boss=emberwing key=${1%%,*}
  case $1 in
    duel:*) scene=pvp2 heroes=${1#duel:}; key=duel${heroes%%,*} ;;
    *=*) scene=pvp4 heroes=${1#*=}; key=${1%%=*} ;;
    raid:*) scene=raid4 heroes= boss=${1#raid:}; key=raid${boss//-/} ;;
  esac
}
sides=(before after); trees=("$before" "$after")
[ -z "${THIRD:-}" ] || { sides+=(third); trees+=("$(realpath "$THIRD")"); }
[ -z "${FOURTH:-}" ] || { sides+=(fourth); trees+=("$(realpath "$FOURTH")"); }
spec=tests/visual/zz-frame-times.spec.ts; servers=()
clean() { for t in "${trees[@]}"; do rm -f "$t/$spec"; done; for p in "${servers[@]}"; do kill -- "-$p" 2>/dev/null || true; done; }
trap clean EXIT
port=4191
for tree in "${trees[@]}"; do
  # The same fight on both: the after tree's own comparison test.
  # Its one addition is after the sample: every frame's own times, for the share of slow ones.
  sed 's/^        frameStepMs: stats(raw.step),$/        frameStepMs: stats(raw.step), steps: raw.step, gaps: raw.frames,/' "$after/tests/visual/battle-performance.spec.ts" > "$tree/$spec"
  grep -q "steps: raw.step" "$tree/$spec" || { echo "$tree: the comparison test no longer has frameStepMs where it was" >&2; exit 1; }
  (cd "$tree"; VISUAL_PORT=$port exec setsid npx vite --config tests/visual/vite.config.ts > "$out/vite-$port.log" 2>&1) & servers+=($!)
  port=$((port + 1))
done
sleep 15
for run in $(seq "${FROM:-1}" $(( ${FROM:-1} + runs - 1 ))); do for level in $levels; do for squad in "${squads[@]}"; do for turn in "${!sides[@]}"; do
  # Another side goes first each round.
  at=$(( (turn + run) % ${#sides[@]} )); side=${sides[at]}; tree=${trees[at]}; port=$((4191 + at))
  play "$squad"
  code=0; (cd "$tree"; VISUAL_PORT=$port PERF_QUALITY=$level PERF_SQUAD=$heroes PERF_RAID_BOSS=$boss npx playwright test --config tests/visual/playwright.config.ts $spec -g $scene --trace off --workers=1 --reporter=line) > "$out/$side-$level-$key-$run.log" 2>&1 || code=$?
  echo "$side $level $squad run $run exit $code"
done; done; done; done
