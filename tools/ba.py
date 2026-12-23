"""ba.py OUT z MOVE|way|s,s ... : before row over after row, for each."""
import sys; sys.path.insert(0,'/tmp/claude-0/s/872716864702/scratchpad'); from ways import grid
from PIL import Image,ImageDraw
b=(80,115,260,275); z=float(sys.argv[2]); rows=[]
for a in sys.argv[3:]:
    m,w,t=a.split('|')
    for d,n in (('aims','BEFORE'),('aims-new','AFTER')):
        i=grid(m,[w],t.split(','),d,b,z); ImageDraw.Draw(i).text((5,i.height-22),n+'  '+m,fill='yellow' if n=='BEFORE' else 'lime',stroke_width=3,stroke_fill='black',font_size=17); rows.append(i)
o=Image.new('RGB',(max(i.width for i in rows),sum(i.height for i in rows))); y=0
for i in rows: o.paste(i,(0,y)); y+=i.height
o.save(sys.argv[1]); print(o.size)
