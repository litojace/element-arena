#!/bin/bash
# Two builds' clips of one fight, one above the other, labeled.
#   clip.sh <today's folder>/<picture>-clip <new folder>/<picture>-clip out.mp4
set -euo pipefail
font=/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf
label() { echo "drawtext=fontfile=$font:text='$1':x=12:y=h-34:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=6"; }
ffmpeg -loglevel error -y -framerate 30 -i "$1/%04d.jpg" -framerate 30 -i "$2/%04d.jpg" \
  -filter_complex "[0]$(label 'Hiện tại')[a];[1]$(label 'Bản mới')[b];[a][b]vstack,pad=ceil(iw/2)*2:ceil(ih/2)*2" \
  -c:v libx264 -crf 21 -pix_fmt yuv420p -movflags +faststart "$3"
