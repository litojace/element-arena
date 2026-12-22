import json,sys,statistics as st,glob,os
S=os.path.dirname(os.path.abspath(__file__))
def load(*fs):
    r=[]
    for f in fs:
        p=f"{S}/{f}.json"
        if os.path.exists(p): r+=json.load(open(p))
    return r
def cell(r,b,n):
    x=[q for q in r if q['boss']==b and q['size']==n]
    if not x: return '-'
    w=[q for q in x if q['won']]
    t=st.median([q['seconds'] for q in w]) if w else 0
    return f"{100*len(w)/len(x):.0f}% {t:.0f}s (n{len(x)})"
for label,fs in [a.split('=') for a in sys.argv[1:]]:
    r=load(*fs.split('+'))
    print('##',label)
    for b in dict.fromkeys(q['boss'] for q in r): print(f"{b:12}",' | '.join(cell(r,b,n) for n in (1,2,3,4)))
