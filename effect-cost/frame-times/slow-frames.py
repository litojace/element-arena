"""slow-frames.py DIR LEVEL SQUAD [OVER_MS]: every frame whose script took longer than OVER_MS (16.7), found again in the
processor profile (script.sh, KINDS=cpu), and what its time went on: by part, by move, and by the dearest functions.
A frame ends where our script has been away for 4 ms; frames are matched to the measured ones by the best shift."""
import collections,glob,json,re,sys
import numpy as np
d,level,squad=sys.argv[1:4]; over=float(sys.argv[4]) if len(sys.argv)>4 else 16.7
short=lambda u:re.split(r"/apps/client/src/|/node_modules/(?:\.vite/deps/)?|/scratchpad/\w+/(?=packages/)",re.sub(r"\?.*","",u))[-1]
C=collections.Counter; everywhere={}
for side in("before","after"):
    everywhere[side]=C()
    for f in sorted(glob.glob(f"{d}/{side}-{level}-{squad}-*.cpu.json")):
        j=json.load(open(f)); p=j["profile"]; N={x["id"]:x for x in p["nodes"]}; up={c:x["id"] for x in p["nodes"] for c in x.get("children",[])}
        info={}
        for i in N:
            S=[];k=i
            while k: c=N[k]["callFrame"]; S.append((c["functionName"] or "(anonymous)",short(c["url"]))); k=up.get(k)
            info[i]=(S,any(n in("step","stepLimitFPS") and "phaser" in u for n,u in S))
        t=0; frames=[]; cur=None; away=0
        for s,dt in zip(p["samples"],p["timeDeltas"]):
            dt/=1000; t+=dt; S,inside=info[s]
            if inside:
                if cur is None: cur={"from":t-dt,"to":t,"rows":[]}
                elif away: cur["rows"].append((away,[("(browser)","")]))
                away=0; cur["rows"].append((dt,S)); cur["to"]=t
            elif cur:
                away+=dt
                if away>4: frames.append(cur); cur=None; away=0
        step=j["raw"]["step"]; long=np.array([x["to"]-x["from"] for x in frames]); step_=np.array(step)
        def fit(o):
            a=long[max(o,0):]; b=step_[max(-o,0):]; n=min(len(a),len(b)); return np.corrcoef(a[:n],b[:n])[0,1] if n>50 else -1
        shift=max(range(-12,13),key=fit)
        print(f"== {side} {f.split('-')[-1][:1]}: {len(step)} frames measured, {len(frames)} in the profile, shift {shift}, match {fit(shift):.2f}")
        for i,v in enumerate(step):
            if v<=over or not 0<=i+shift<len(frames): continue
            x=frames[i+shift]; part,move,fn=C(),C(),C()
            for dt,S in x["rows"]:
                n,u=S[0]; part["collector" if "garbage" in n else "browser" if n in("(browser)","(program)") else "drawing" if any("graphics-render" in w or "draw-commands" in w or (m=="render" and "phaser" in w) for m,w in S) else "effects" if any(re.match(r"(skill-|ultimate-|fx-)",w) for _,w in S) else "rest"]+=dt
                own=[w for _,w in S if re.match(r"(skill|ultimate)-fx/",w)]
                if own: move[own[-1].split("/")[-1][:-3]]+=dt
                seen=[f"{m} {w.split('/')[-1]}" for m,w in S if w and "phaser" not in w and "node_modules" not in w]
                for name in dict.fromkeys(seen): fn[name]+=dt
                if not S[0][1] or "phaser" in S[0][1]: fn[f"*{n}"]+=dt
            everywhere[side].update(fn); top=lambda c,n:", ".join(f"{k} {w:.1f}" for k,w in c.most_common(n))
            print(f"  #{i} {v:.0f} ms (profile {x['to']-x['from']:.0f}) at {x['from']/1000:.2f} s: {top(part,5)} | moves: {top(move,3)}\n      with callees: {top(fn,14)}")
