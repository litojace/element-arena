import json,subprocess,numpy as np
S='/tmp/claude-0/s/942005895929/scratchpad/'; O=S+'36-nine-never-heard.mp4'
SR=48000
y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',O,'-vn','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).astype(float)
h=SR//200; e=np.array([10*np.log10((y[i:i+h]**2).mean()+1e-9) for i in range(0,len(y)-h,h)])
def moments(d,title):
    j=json.load(open(S+f'film/rare-{d}.json')); out=[]; prev=None
    for i,s in enumerate(j['snaps']):
        r=s.get('raid') or {}; ws={w['id'] for w in r.get('warnings',[])}
        st=dict(w=ws,down=set((r.get('downed') or {}).keys()),ring=r.get('closingRadius') is not None,links=len(r.get('lightLinks') or []),step=(r.get('dream') or {}).get('step',0),br=r.get('exposedUntil',0),fall=[t.get('fallenAt') is not None for t in r.get('twins') or []],hits={x['id'] for x in s.get('events',[]) if x['kind']=='hit'})
        if prev:
            t=i/30
            if title.startswith(('1.','2.')) and st['hits']-prev['hits']: out.append((t,'the hit'))
            if title.startswith('4') and st['down']-prev['down']: out.append((t,'falls'))
            if title.startswith('5') and st['ring'] and not prev['ring']: out.append((t,'ring appears'))
            if title.startswith(('6','7')) and st['fall']!=prev['fall']: out.append((t,'falls / up'))
            if title.startswith(('8','9')) and st['w']-prev['w']: out.append((t,'warning drawn'))
            if title.startswith('10') and st['links']>prev['links']: out.append((t,f"light {st['links']}"))
            if title.startswith('11') and st['step']>prev['step']: out.append((t,f"step {st['step']}"))
        prev=st
    if title.startswith('3'): out=[(c['at'],'press') for c in j['cues']]
    return out
worst=0
for c in json.load(open(S+'rareclip/table.json')):
    for t,what in moments(c['d'],c['title']):
        if not c['from']<=t<c['to']-.05: continue
        at=c['at']+t-c['from']; k=int(at*200); 
        base=e[max(0,k-24):k-8]; seg=e[max(0,k-8):k+20]; peak=e[k-8:k+60].max()
        on=next((n for n in range(len(seg)) if seg[n]>-60 and seg[n]>min(base.max()+6,peak-3)),None)
        off=None if on is None else (max(0,k-8)+on)/200-at
        print(f"{c['title'][:36]:37}{c['label']:6}{what:14} picture {at:6.2f}  sound {'none' if off is None else format(at+off,'6.2f')}  off {'-' if off is None else format(off,'+.3f')}  loudest {peak:5.1f}")
        if off is not None: worst=max(worst,abs(off))
print('worst',worst, 'length',round(len(y)/SR,2))
