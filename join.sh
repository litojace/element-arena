cd /tmp/claude-0/s/569699189147/scratchpad/clip; ffmpeg -v error -y -i main/phone-30fps.mp4 -i b3/phone-30fps.mp4 -i l1.png -i l2.png -filter_complex "[0:v]crop=760:750:287:0[a];[1:v]crop=760:750:287:0[b];[a][2:v]overlay=0:640[a1];[b][3:v]overlay=0:640[b1];[a1]pad=764:750:0:0:black[a2];[a2][b1]hstack,format=yuv420p[v]" -map "[v]" -c:v libx264 -profile:v high -crf 18 -preset slow -r 30 -an -movflags +faststart sunbara-truoc-sau.mp4
ffprobe -v error -show_entries stream=codec_name,profile,width,height,duration,pix_fmt -of csv sunbara-truoc-sau.mp4; ls -la sunbara-truoc-sau.mp4
for t in 1 4 6 7 8 9 10 11.5; do ffmpeg -v error -y -ss $t -i sunbara-truoc-sau.mp4 -frames:v 1 j$t.png; done
montage j6.png j7.png j8.png j9.png -tile 2x2 -geometry 1000x+4+4 sheet.png 2>/dev/null || python3 -c "
from PIL import Image
s=Image.new('RGB',(2000,2000))
for i,t in enumerate(['1','4','6','7','8','9','10','11.5']):
  im=Image.open('j%s.png'%t).resize((1000,492)); s.paste(im,(i%2*1000,i//2*500))
s.save('sheet.png')"
