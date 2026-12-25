#!/bin/bash
# ultstrip.sh <champion>...: each film as pictures every 0.2 s, 8 across, 300 px -> ult/<c>/strip.jpg; its light and loudness
cd /tmp/claude-0/s/994232672153/scratchpad/ult
for c in "$@"; do ffmpeg -y -loglevel error -i $c/$c.mp4 -vf "fps=5,scale=300:-1,drawtext=text='$c %{pts\:flt}':x=4:y=h-20:fontsize=16:fontcolor=white:box=1:boxcolor=black@.6,tile=8x$(python3 -c "
import subprocess,math;d=float(subprocess.run('ffprobe -v error -show_entries format=duration -of csv=p=0 $c/$c.mp4'.split(),capture_output=True,text=True).stdout);print(math.ceil(d*5/8))")" -frames:v 1 -q:v 3 $c/strip.jpg
echo "$c $(ffmpeg -hide_banner -nostats -i $c/$c.mp4 -af volumedetect -f null - 2>&1 | grep -oE "(mean|max)_volume: [-0-9.]+ dB" | tr '\n' ' ')"; done
