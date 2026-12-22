#!/bin/bash
# render.sh <label> <tree: today|main|try> <ONLY> <repeats> <dumps...>  → film/<dump>/<label>/r<n>.wav
S=/tmp/claude-0/s/942005895929/scratchpad; export S F=$S/film LABEL=$1 TREE=$2 V=$3 PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome PLAYER=0; N=$4; shift 4
case $TREE in pr) export D=$S/pr-tree VISUAL_PORT=4184;; mix) export D=$S/mix-tree VISUAL_PORT=4184;; skills) export D=$S/skills-tree VISUAL_PORT=4183;; today) export D=$S/today-tree VISUAL_PORT=4181;; try) export D=$S/try-tree VISUAL_PORT=4182;; main) export D=/home/user/element-arena;; esac
one() { o=$F/$1/$LABEL; mkdir -p $o/t$2; cd $D; ROUND=$F/$1.json OUT=$o/t$2 ONLY=$V npx playwright test --config scripts/skill-sfx/playwright.config.ts play-match.spec.ts --trace off --output $S/pw/$LABEL-$1-$2 > $o/$2.log 2>&1; mv $o/t$2/$V.wav $o/r$2.wav && rm -r $o/t$2 || echo "FAILED $1 $2"; }
export -f one; for d in "$@"; do for n in $(seq $N); do echo $d $n; done; done | xargs -P ${P:-2} -L1 bash -c 'one $0 $1'
