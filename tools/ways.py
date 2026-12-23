"""ways.py OUT MOVE "way,way" "s,s" [DIR]: one move's caster, each way a row, each moment a column, at 4x (2x of the still)."""
import sys
from PIL import Image,ImageDraw,ImageFont
S='/tmp/claude-0/s/872716864702/scratchpad/'
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',15)
def grid(move,ways,times,d='aims',box=(70,60,270,290),z=1.5):
    w,h=int((box[2]-box[0])*z),int((box[3]-box[1])*z)
    o=Image.new('RGB',(w*len(times),h*len(ways)))
    for r,way in enumerate(ways):
        for c,t in enumerate(times):
            i=Image.open(f'{S}{d}/{move}__{way}__{t}.png').convert('RGB').crop(box).resize((w,h),3)
            ImageDraw.Draw(i).text((5,3),f'{way} {t}',font=F,fill='white',stroke_width=2,stroke_fill='black'); o.paste(i,(c*w,r*h))
    return o
if __name__=='__main__':
    o=grid(sys.argv[2],sys.argv[3].split(','),sys.argv[4].split(','),*(sys.argv[5:6]or['aims'])); o.save(sys.argv[1]); print(o.size)
