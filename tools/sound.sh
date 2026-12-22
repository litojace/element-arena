#!/bin/bash
S=${SCRATCH:?}; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome; cd $S/g1
ROUND=$S/clips/$1/round.json OUT=$S/clips/$1 PLAYER=0 TAIL=2 npx playwright test --config scripts/pvp-video/playwright.config.ts --output $S/pwout/snd-$1 --trace off audio.spec > $S/clips/$1.snd.log 2>&1; tail -2 $S/clips/$1.snd.log; ffmpeg -hide_banner -nostats -i $S/clips/$1/audio.wav -af volumedetect -f null - 2>&1 | grep -E "mean_vol|max_vol"
