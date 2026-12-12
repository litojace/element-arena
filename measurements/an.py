import json,glob,statistics as st
for f in sorted(glob.glob('*.json')):
    r=json.load(open(f))
    if len(r)<10: continue
    t0=r[0]['t']
    # phases by focus vx sign
    def seg(cond): return [x for x in r if x['fvx'] is not None and cond(x)]
    run=[i for i in range(1,len(r)) if r[i]['fvx'] and r[i]['fvx']>150 and r[i-1]['fvx'] and r[i-1]['fvx']>150]
    dsx=[r[i]['sx']-r[i-1]['sx'] for i in run]
    dscr=[r[i]['scrX']-r[i-1]['scrX'] for i in run]
    rev_sx=sum(1 for i in range(1,len(dsx)) if dsx[i]*dsx[i-1]<0 and abs(dsx[i])>0.05 and abs(dsx[i-1])>0.05)
    back_sx=sum(1 for d in dsx if d< -0.05)
    rev_scr=sum(1 for i in range(1,len(dscr)) if dscr[i]*dscr[i-1]<0 and abs(dscr[i])>0.5 and abs(dscr[i-1])>0.5)
    deltas=[x['d'] for x in r]
    fvx=[r[i]['fvx'] for i in run]
    dfvx=[abs(fvx[i]-fvx[i-1]) for i in range(1,len(fvx))]
    # world px step per frame vs delta
    dpx=[r[i]['px']-r[i-1]['px'] for i in run]
    spd=[ (r[i]['px']-r[i-1]['px'])/max(1e-3,r[i]['d'])*1000 for i in run]
    print(f"{f}: frames={len(r)} running={len(run)} delta med={st.median(deltas):.1f} max={max(deltas):.1f}")
    print(f"   cam scroll dx/frame: med={st.median(dsx):.2f} min={min(dsx):.2f} max={max(dsx):.2f} backsteps={back_sx} reversals={rev_sx}")
    print(f"   fighter screen dx/frame: med={st.median(dscr):.2f} min={min(dscr):.2f} max={max(dscr):.2f} reversals(>0.5px)={rev_scr}")
    print(f"   fighter world speed px/s: med={st.median(spd):.0f} min={min(spd):.0f} max={max(spd):.0f}")
    print(f"   focus vx: med={st.median(fvx):.0f} min={min(fvx):.0f} max={max(fvx):.0f} max step={max(dfvx):.0f}")
