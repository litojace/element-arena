#!/bin/bash
# ultcut.sh <champion>...: cut a finished take again at the plan's `end` (picture filmed from the move's start, sound from the whole match).
S=/tmp/claude-0/s/994232672153/scratchpad
for c in "$@"; do D=$S/ult/$c
  # `left`: where the square starts in the 1140 px wide take (30 = its middle): the name is held inside the whole take.
  read from len left <<< $(python3 -c "
import json;k=json.load(open('$D/dump.json'))['skills'][0];p=json.load(open('$S/ult/plan.json'))['$c'];print(k['from'],min(k['to']-k['from'],p.get('end',99)),p.get('left',30))")
  ffmpeg -y -loglevel error -t $len -i $D/phone-60fps.mp4 -ss $from -t $len -i $D/new.wav -af "afade=t=in:d=0.03,afade=t=out:st=$(python3 -c "print($len-0.4)"):d=0.4" -vf crop=1080:1080:$left:0 -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $D/$c.mp4 && echo "$c cut $len s"
done
