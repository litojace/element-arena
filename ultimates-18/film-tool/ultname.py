"""ultname.py <champion>...: is the bar of the move's name whole on all four sides of the square? Room left on each side, in pixels of the 1080 film, from the page's own box (name.log)"""
import json,re,sys
S='/tmp/claude-0/s/994232672153/scratchpad/ult/'; TAKE=1.5  # film pixels to one of the page
for c in sys.argv[1:]:
    left=json.load(open(S+'plan.json'))[c].get('left',30)
    name,*box=re.search(r'name box: (.+) @ ([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)',open(S+c+'/name.log').read()).groups()
    l,t,r,b=(float(v)*TAKE for v in box); room=dict(left=round(l-left),top=round(t),right=round(1080+left-r),bottom=round(1080-b))
    print(c,name,room,'WHOLE' if min(room.values())>=0 else 'CUT')
