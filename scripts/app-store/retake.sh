#!/usr/bin/env bash
# Remakes everything App Store Connect gets, from today's game
# (docs/app-store-screenshots.md, "The final take"):
#   the ten screenshots for the iPhone and the iPad, in three lanes;
#   the seams' check, the cast sheets and the contact sheets;
#   the in-app purchase review picture, at both sizes.
# About 6 minutes on 4 CPUs. Logs: app-store-screenshots/logs/.
set -uo pipefail
cd "$(dirname "$0")/../.."
logs=app-store-screenshots/logs
mkdir -p "$logs"
config=scripts/app-store/playwright.config.ts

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
# shoot <lane> <devices> <scenes>
shoot() {
  DEVICES=$2 SCENES=$3 run "$1" npx playwright test --config "$config" \
    scripts/app-store/screenshots.spec.ts --trace off \
    --output "test-results/app-store-$1"
}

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
# The party's den is in the set only when SWAP puts it there.
stills=story,spire,plaza,shop,pets,party
lanes=()
shoot iphone-fights iphone-medium "$fights" & lanes+=($!)
shoot ipad-fights ipad-13 "$fights" & lanes+=($!)
shoot screens iphone-medium,ipad-13 "$stills" & lanes+=($!)
for lane in "${lanes[@]}"; do wait "$lane" || failed=1; done
[ "$failed" = 0 ] || exit 1

run seams npx playwright test --config "$config" \
  scripts/app-store/seams.spec.ts --trace off || failed=1
run cast npx tsx scripts/app-store/cast-sheet.ts || failed=1
run contact npx tsx scripts/app-store/contact-sheet.ts || failed=1
run iap npx playwright test --config scripts/coin-packs/playwright.config.ts \
  --trace off || failed=1
grep -q "STORY_MODE_ON = true" apps/client/src/story/story-flag.ts ||
  echo "WARNING shot 2 shows the story mode, which is still off in this checkout (story-flag.ts): do not upload the set"
exit "$failed"
