#!/usr/bin/env bash
# Takes the App Store pictures again from today's game, in the layout the owner
# approved (docs/app-store-screenshots.md, "The final take"):
#   the screens of the ten scenes, for the iPhone and the iPad, in three lanes;
#   the ten pictures of each, laid out by stage/make.sh;
#   a sheet of each set, and each picture beside the approved one;
#   the in-app purchase review picture, at both sizes.
#
#   PW_CHROMIUM=<chromium> scripts/app-store/retake.sh
#
# SHOTS=ffa,spire and DEVICES=ipad-13 take some of them. Nothing is uploaded.
# About 40 minutes for all twenty on 4 CPUs. Logs: app-store-screenshots/logs/.
set -uo pipefail
cd "$(dirname "$0")/../.."
out=$PWD/app-store-screenshots
logs=$out/logs
stage=scripts/app-store/stage
mkdir -p "$logs"
export APP_STORE_OUT=$out RAID_BOSS=${RAID_BOSS:-grumblecrag}
export SHOTS=${SHOTS:-raid,story,duel,roster,teams,ffa,spire,plaza,shop,pets}
devices=${DEVICES:-iphone-medium,ipad-13}

# run <name> <command...>: its output to a log; its last lines if it fails.
run() {
  local name=$1
  shift
  if "$@" >"$logs/$name.log" 2>&1; then
    echo "ok      $name"
  else
    echo "FAILED  $name ($logs/$name.log)"
    tail -n 30 "$logs/$name.log"
    return 1
  fi
}
# both <list> <list>: what is in both comma-separated lists.
both() {
  comm -12 <(tr , '\n' <<<"$1" | sort) <(tr , '\n' <<<"$2" | sort) | paste -sd,
}
# shoot <lane> <devices> <scenes>: the screens alone, without a layout.
shoot() {
  local on scenes
  on=$(both "$2" "$devices")
  scenes=$(both "$3" "$SHOTS")
  [ -n "$on" ] && [ -n "$scenes" ] || return 0
  CAPTURE_ONLY=1 DEVICES=$on SCENES=$scenes run "$1" npx playwright test \
    --config scripts/app-store/playwright.config.ts \
    scripts/app-store/screenshots.spec.ts --trace off \
    --output "test-results/app-store-$1"
}

# The Python that draws: PYTHON, or one made here the first time.
if [ -z "${PYTHON:-}" ]; then
  PYTHON=$out/venv/bin/python
  [ -x "$PYTHON" ] || run venv python3 -m venv "$out/venv" || exit 1
  "$PYTHON" -c "import bpy, cv2, numpy, PIL, scipy" 2>/dev/null ||
    run packages "$PYTHON" -m pip install bpy==5.3.1 numpy pillow scipy \
      opencv-python-headless || exit 1
fi
export PYTHON

# One harness server for every lane; one already running is used as it is.
port=${VISUAL_PORT:-4179}
up() { curl -s -o /dev/null "http://localhost:$port/"; }
if ! up; then
  npx vite --config tests/visual/vite.config.ts >"$logs/harness.log" 2>&1 &
  harness=$!
  trap 'kill "$harness" 2>/dev/null' EXIT
  for _ in $(seq 60); do up && break; sleep 1; done
  up || { echo "FAILED  harness ($logs/harness.log)"; exit 1; }
fi

failed=0
fights=raid,duel,teams,ffa,roster
stills=story,spire,plaza,shop,pets
lanes=()
shoot iphone-fights iphone-medium "$fights" & lanes+=($!)
shoot ipad-fights ipad-13 "$fights" & lanes+=($!)
shoot screens iphone-medium,ipad-13 "$stills" & lanes+=($!)
for lane in "${lanes[@]}"; do wait "$lane" || failed=1; done
[ "$failed" = 0 ] || exit 1

CAPTURES=$out/raw DEVICES=$devices run pictures "$stage/make.sh" || exit 1

# The approved pictures: APPROVED, or the ones kept on their own branch.
kept=claude/app-store-shots-2-0-pictures
if [ -z "${APPROVED:-}" ]; then
  APPROVED=$out/approved/stage
  mkdir -p "$out/approved"
  run approved bash -c "git fetch origin $kept &&
    git archive FETCH_HEAD stage | tar x -C '$out/approved'" || failed=1
fi
for device in ${devices//,/ }; do
  run "sheet-$device" "$PYTHON" "$stage/sheet.py" set "$out/$device" \
    "$out/sheet-$device.jpg" || failed=1
  run "beside-$device" "$PYTHON" "$stage/sheet.py" beside "$APPROVED/$device" \
    "$out/$device" "$out/beside/$device" || failed=1
done
run iap npx playwright test --config scripts/coin-packs/playwright.config.ts \
  --trace off || failed=1
grep -q "STORY_MODE_ON = true" apps/client/src/story/story-flag.ts ||
  echo "WARNING shot 2 shows the story mode, which is still off in this checkout (story-flag.ts): do not upload the set"
exit "$failed"
