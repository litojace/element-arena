#!/bin/bash
# snd.sh <clip>: the approved new sounds of a filmed round, by the skill-sounds renderer on claude/game-sounds, as the clip's audio.wav.
S=/tmp/claude-0/s/215315732532/scratchpad; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome VISUAL_PORT=4186; cd $S/snd
ROUND=$S/clips/$1/round.json OUT=$S/clips/$1/snd ONLY=new MUSIC=1 PLAYER=0 timeout 600 npx playwright test --config scripts/skill-sfx/playwright.config.ts --output $S/pwout/snd-$1 --trace off play-match.spec < /dev/null > $S/clips/$1.snd.log 2>&1
[ -f $S/clips/$1/snd/new.wav ] && mv $S/clips/$1/snd/new.wav $S/clips/$1/audio.wav && echo "$1 $(ffmpeg -hide_banner -nostats -i $S/clips/$1/audio.wav -af volumedetect -f null - 2>&1 | grep -oE '(mean|max)_volume: [-0-9.]+' | tr '\n' ' ') $(ffprobe -v error -show_entries format=duration -of csv=p=0 $S/clips/$1/audio.wav)" >> $S/clips/snd.txt || tail -5 $S/clips/$1.snd.log
