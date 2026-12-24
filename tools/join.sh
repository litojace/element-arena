# join.sh <clips dir> <out dir>: each language's comics in order into one film, one gain, true peak -2 dBFS
S=/tmp/claude-0/s/602880262297/scratchpad; mkdir -p $2
for l in vi en; do
  : > $1/$l.txt
  for c in opening roof field captain edge back-again dome bridge nest morning evening; do f=$(ls $1/ch4.$c-$l*.mp4 2>/dev/null | grep -v reply | head -1); [ -z "$f" ] && { echo "MISSING $c $l"; exit 1; }; echo "file '$f'" >> $1/$l.txt; done
  tp=$(ffmpeg -hide_banner -nostats -f concat -safe 0 -i $1/$l.txt -af ebur128=peak=true -vn -f null - 2>&1 | grep "Peak:" | tail -1 | grep -oE "[-0-9.]+")
  g=$(python3 -c "print(round(-2.0-($tp),2))"); echo "$l peak $tp gain $g"
  ffmpeg -y -hide_banner -loglevel error -f concat -safe 0 -i $1/$l.txt -c:v copy -af "aresample=async=1:first_pts=0,volume=${g}dB,apad" -shortest -c:a aac -b:a 160k -movflags +faststart $2/chapter-4-$l.mp4
  ffprobe -v error -show_entries format=duration,size:stream=codec_name,width,height,r_frame_rate -of compact $2/chapter-4-$l.mp4
  ffmpeg -hide_banner -nostats -i $2/chapter-4-$l.mp4 -af ebur128=peak=true -vn -f null - 2>&1 | grep -E "I:|Peak:" | tail -2
done
