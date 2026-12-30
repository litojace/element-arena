# Builds the table for programs, the map and the pages for people from one source: python3 build.py
import copy,re,os
OUT=os.path.dirname(os.path.abspath(__file__))+'/'
exec(open(OUT+'ep2_21_47.py').read())
t0={}
for l in open(OUT+'../episode-2-timing.md'):
    m=re.match(r'\|\s*(\w+)\s*\|\s*(\d+:\d\d\.\d)\s*\|\s*([\d.]+)',l)
    if m: t0[m[1]]=(m[2],m[3])
FIG=['Cindrake','Mossloth','Voltkit','Pyranda']
rows=[];md=[];cur=copy.deepcopy(st);log=[]
n1=lambda v:'' if v=='' else ('%g'%v)
def line(sh,p,who,d,ch,how): rows.append('\t'.join([sh,p,who,*[n1(d.get('x','')),n1(d.get('y',''))],*[d.get(k,'') for k in F[2:]],ch,how]))
def words(who,d):
    pl='' if d['x']=='' else f"({n1(d['x'])}, {n1(d['y'])}) {d['on']}"
    if who in FIG: return f"{pl}, faces {d['face']}. {d['pose'][0].upper()+d['pose'][1:]}. Paws: {d['paws']}. Eyes {d['eyes']}. _{d['mood'][0].upper()+d['mood'][1:]}_"
    return '; '.join(x for x in [pl,d['face'],d['pose']] if x)
for s in S:
    n=s['n'];start=copy.deepcopy(cur);chg={}
    for w,v in s['end'].items():
        how,d=v if isinstance(v,tuple) else ('in the picture',v)
        assert w in cur,w
        assert set(d)<=set(F),d
        chg[w]=(how,{k:x for k,x in d.items() if cur[w].get(k)!=x}); cur[w].update(d)
    for w in cur:
        line(n,'start',w,start[w],'','')
    for w in cur:
        c=chg.get(w); line(n,'end',w,cur[w],','.join(c[1]) if c else '',c[0] if c else '')
    T,L=t0[n]
    md+=[f"### {n} · {T} · {L} s","",f"**Camera** {s['cam']}. **In the picture:** {s['seen']}.  ",f"**Why now:** {s['why']} **A stranger thinks:** {s['stranger']}","","| Who | Start | End, and how one sees the change |","| --- | --- | --- |"]
    offs=[]
    for w in cur:
        c=chg.get(w)
        if c and c[1]:
            keep=' '.join(f"**{k}** {n1(x) if k in 'xy' else x}." for k,x in c[1].items())
            if 'x' in c[1] or 'y' in c[1]:
                keep=f"**to** ({n1(cur[w]['x'])}, {n1(cur[w]['y'])}). "+' '.join(f"**{k}:** {x}." for k,x in c[1].items() if k not in 'xy')
            else: keep=' '.join(f"**{k}:** {x}." for k,x in c[1].items())
            hw='' if c[0]=='in the picture' else c[0][0].upper()+c[0][1:].rstrip('.')+('' if c[0].endswith(')') else '.')+' '
            md.append(f"| {w} | {words(w,start[w])} | {hw}{keep} |")
        elif w in FIG or w=='box': md.append(f"| {w} | {words(w,start[w])} | same |")
        else: offs.append(w)
    md+=["",f"Unchanged: {', '.join(offs)}.","" ]
open(OUT+'ep2-21-47.tsv','w').write('\t'.join(['shot','at','who','x','y','on','face','pose','paws','eyes','mood','changed','how_seen'])+'\n'+'\n'.join(rows)+'\n')
open(OUT+'ep2-21-47-shots.tsv','w').write('shot\tstarts\tlong\tcamera\tin_picture\twhy\tstranger_thinks\n'+'\n'.join('\t'.join([s['n'],*t0[s['n']],s['cam'],s['seen'],s['why'],s['stranger']]) for s in S)+'\n')
open(OUT+'../episode-2-picture-by-picture.md','w').write(open(OUT+'ep2-21-47-head.md').read()+'\n'+'\n'.join(md))
# maps
COL={'Cindrake':'#e8501e','Mossloth':'#7a8a4e','Voltkit':'#e0a800','Pyranda':'#a03a1c','box':'#6b4423','spoon':'#b07a3a','nut A':'#3a1c10'}
groups=[('21 to 26',['21','22','23','24','25','25b','26']),('27 to 34',['27','28','29','29b','30','31','32','33','34']),('35 to 43',['35','36','37','38','39','40','41','42','42b','43']),('44 to 47',['43b','44','45','46','47'])]
X=lambda x:90+x*62; Y=lambda y:155-y*34
H=300; svg=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 980 {H*4}" font-family="Arial, sans-serif" font-size="13"><rect width="980" height="{H*4}" fill="#fff"/>']
val={}
for r in rows:
    c=r.split('\t'); val[(c[0],c[1],c[2])]=c
for g,(nm,shs) in enumerate(groups):
    o=g*H; svg.append(f'<g transform="translate(0,{o})"><text x="12" y="20" font-size="17" font-weight="bold">{nm}</text><text x="380" y="20" fill="#c0508a">cupboards (+y)</text><text x="380" y="292" fill="#777">sacks side (-y): camera A stands here</text><text x="880" y="150" fill="#777">camera B</text><rect x="20" y="115" width="60" height="80" fill="#444"/><text x="30" y="160" fill="#fff">oven</text><rect x="{X(0)}" y="{Y(1)}" width="{620}" height="68" fill="#f4ecdf" stroke="#b9a88e"/><rect x="0" y="{H-1}" width="980" height="1" fill="#ddd"/>')
    for x in range(0,13): svg.append(f'<text x="{X(x)-3}" y="276" font-size="10" fill="#aaa">{x}</text>')
    for w in ['box','spoon','nut A','Mossloth','Pyranda','Voltkit','Cindrake']:
        pts=[]
        for sh in shs:
            for p in ('start','end'):
                c=val[(sh,p,w)]
                if w in('spoon','nut A') and c[5] not in('bench','floor','ceiling','air'): continue
                q=(float(c[3]),float(c[4]))
                if not pts or pts[-1][0]!=q: pts.append((q,sh))
        if not pts: continue
        if len(pts)>1: svg.append(f'<polyline points="{" ".join(f"{X(a)},{Y(b)}" for (a,b),_ in pts)}" fill="none" stroke="{COL[w]}" stroke-width="2" stroke-dasharray="{"4 3" if w in("box","spoon","nut A") else "0"}" opacity=".8"/>')
        for i,((a,b),sh) in enumerate(pts):
            big=i==len(pts)-1
            svg.append(f'<circle cx="{X(a)}" cy="{Y(b)}" r="{7 if big else 4}" fill="{COL[w] if big else "#fff"}" stroke="{COL[w]}" stroke-width="2"/>')
        a,b=pts[-1][0]; dy={'box':-12,'spoon':-24,'nut A':20,'Mossloth':22,'Pyranda':22,'Voltkit':22,'Cindrake':-12}[w]
        svg.append(f'<text x="{X(a)-22}" y="{Y(b)+dy}" fill="{COL[w]}" font-weight="bold">{w}</text>')
    svg.append('</g>')
open(OUT+'ep2-21-47-map.svg','w').write('\n'.join(svg)+'</svg>\n')
