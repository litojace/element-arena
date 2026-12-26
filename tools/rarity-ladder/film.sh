#!/bin/bash
# film.sh <out.mp4> <folder with NNNN.png frames>... : one film of the clips in
# a row, encoded once at a constant 30 frames a second and one picture size.
# (Joining finished clips of two sizes with a stream copy broke its clock.)
OUT=$1; shift; inp=(); flt=""; n=0
for c in "$@"; do
  inp+=(-framerate 30 -i "$c/%04d.png")
  flt+="[$n:v]scale=1688:780:flags=lanczos,setsar=1,format=yuv420p[v$n];"; n=$((n + 1))
done
for ((j = 0; j < n; j++)); do flt+="[v$j]"; done
ffmpeg -y -v error "${inp[@]}" -filter_complex "${flt}concat=n=$n:v=1:a=0,fps=30[o]" -map "[o]" -r 30 -fps_mode cfr \
  -c:v libx264 -crf 20 -preset slow -g 30 -pix_fmt yuv420p -movflags +faststart "$OUT" </dev/null
