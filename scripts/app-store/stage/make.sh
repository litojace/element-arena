#!/usr/bin/env bash
# Makes the App Store pictures (docs/app-store-screenshots.md, "The stage"):
# each of them the game's own screen in a device, its champions round it, in
# one of the game's painted places.
#
#   PYTHON=<venv>/bin/python PW_CHROMIUM=<chromium> scripts/app-store/stage/make.sh
#
# DEVICES=iphone-medium,ipad-13 and SHOTS=raid,story… make some of them;
# CAPTURES=<folder> takes the screens there instead of playing the game again;
# PERCENT=40 SAMPLES=10 makes drafts. About a minute a picture on 4 CPUs.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../../.." && pwd)
out=${APP_STORE_OUT:-$root/app-store-screenshots}
python=${PYTHON:-python3}
export PYTHONDONTWRITEBYTECODE=1
all=raid,story,duel,roster,teams,ffa,spire,plaza,shop,pets
IFS=, read -ra shots <<<"${SHOTS:-$all}"
IFS=, read -ra devices <<<"${DEVICES:-iphone-medium,ipad-13}"

cd "$root"
if [ -z "${CAPTURES:-}" ]; then
  CAPTURE_ONLY=1 RAID_BOSS=grumblecrag SCENES=$(IFS=,; echo "${shots[*]}") \
    DEVICES=$(IFS=,; echo "${devices[*]}") APP_STORE_OUT=$out \
    npx playwright test --config scripts/app-store/playwright.config.ts \
    scripts/app-store/screenshots.spec.ts --trace off --output test-results/app-store-stage
fi
captures=${CAPTURES:-$out/raw}

cuts=$out/cuts
fronts=$out/fronts
mkdir -p "$cuts" "$fronts"
[ -n "${KEEP_CUTS:-}" ] || {
  npx tsx "$here/cutouts.ts" "$cuts"
  npx tsx "$here/rig-cutouts.ts" "$cuts"
  cp "$here/../art/cragmuff.png" "$cuts/"
}
"$python" "$here/cutbox_test.py"
"$python" "$here/sizes_test.py"
for device in "${devices[@]}"; do
  mkdir -p "$out/$device"
  for shot in "${shots[@]}"; do
    "$python" "$here/foreground.py" "$shot" "$device" "$fronts/$shot-$device.png" \
      --cuts "$cuts" --percent "${PERCENT:-100}" --samples "${SAMPLES:-32}" | grep CHECK
    "$python" "$here/picture.py" "$shot" "$device" "$fronts/$shot-$device.png" \
      "$out/$device" --captures "$captures" --places "$here/../art" --cuts "$cuts"
  done
done
