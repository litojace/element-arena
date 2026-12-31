#!/bin/bash
# Every case on two builds, in turns; have the machine to itself.
#   matrix.sh OLD_CHECKOUT NEW_CHECKOUT OUT.jsonl
# CASES, LEVELS, SPECS and ROUNDS pick less; SAVE is run after each case (to
# push what is measured: a cloud container can go at any time).
old=$(realpath "$1") new=$(realpath "$2")
touch "$3" && export PACE_OUT=$(realpath "$3") PLAY_SECONDS=${PLAY_SECONDS:-8} AURA=${AURA:-solar-aura}

fight() {
  unset BOSS WORN ALLWEAR HEROES
  export COURT=frostbite-lake MODE=ffa
  case $1 in
    duel) export MODE=duel HEROES=pyranda,terradon ;;
    four) export HEROES=voltkit,cindrake,tidefin,lumoth ;;
    # The dearest kits (docs/network-performance.md, "The redrawn moves").
    heavy) export HEROES=mossloth,terradon,tidefin,auralynx ;;
    raid) export MODE=raid BOSS=emberwing HEROES=pyranda,mystowl,astrabun,pangrove ;;
    # Everybody in the dearest costume, aura and pet.
    six) export WORN=all ALLWEAR=1 HEROES=mossloth,terradon,tidefin,auralynx,lumoth,pangrove ;;
  esac
}
run() { # old|new, spec
  [ "$1" = old ] && cd "$old" && export VISUAL_PORT=4181
  [ "$1" = new ] && cd "$new" && export VISUAL_PORT=4182
  # By its whole name: "pace" alone matches this folder, and so every spec.
  TAG=$1 timeout 580 npx playwright test --trace off --workers=1 \
    --config scripts/perf/battle-pace/playwright.config.ts "/$2.spec" 2>&1 |
    grep -E "Error|failed"
}
for round in $(seq 1 "${ROUNDS:-1}"); do
  for case in ${CASES:-duel four heavy raid six}; do
    for level in ${LEVELS:-low medium high}; do
      fight "$case"
      export LEVEL=$level CASE=$case
      # Which build goes first alternates.
      [ $((round % 2)) = 1 ] && order="old new" || order="new old"
      for spec in ${SPECS:-pace live}; do
        for build in $order; do run "$build" "$spec"; done
      done
      echo "$(date +%H:%M:%S) round $round $case $level"
      [ -n "$SAVE" ] && eval "$SAVE"
    done
  done
done
