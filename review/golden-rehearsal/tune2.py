# tune.py start.json out-prefix rounds climbs : fits each rule's and zone's power to the target
import json,sys,subprocess,math,collections
v=json.load(open(sys.argv[1])); pre=sys.argv[2]; rounds=int(sys.argv[3]); climbs=sys.argv[4]
T=0.78; K=5
lg=lambda p:math.log(p/(1-p))
for r in range(rounds):
    subprocess.run(["python3","scales.py",json.dumps(v)],cwd="wt",check=False) if False else subprocess.run(["python3","../scales.py",json.dumps(v)],cwd="wt",check=True)
    n=f"{pre}{r}"; json.dump(v,open(f"wk/{n}.json","w"))
    out=subprocess.run(["bash","mr.sh",n,"human","1",climbs,"normal",str(1+r*int(climbs))],capture_output=True,text=True,env={**__import__('os').environ,"SPIRE_WEEKLY_PICKS":"person"})
    open(f"wk/{n}.txt","w").write(out.stdout+out.stderr[-2000:])
    rows=[json.loads(l) for k in range(4) for l in open(f"wk/{n}-{k}.jsonl")]
    def share(key):
        d=collections.defaultdict(list)
        for x in rows: d[str(x[key])].append(x["won"])
        return {k:(sum(w)+T*2)/(len(w)+2) for k,w in d.items()}
    z,q=share("zone"),share("rule"); allp=sum(x["won"] for x in rows)/len(rows)
    print(n,"all",round(allp,3),"min",round(sum(x["whole"] for x in rows if x["won"])/max(1,sum(x["won"] for x in rows))/60,2),{k:round(p,2) for k,p in sorted(z.items())},{k:round(p,2) for k,p in q.items()},flush=True)
    m=(lg(min(.97,max(.03,allp)))-lg(T))/K
    for d,s in((v["zone"],z),(v["rule"],q)):
        for k,p in s.items():
            step=(lg(min(.97,max(.03,p)))-lg(T))/K
            # both tables see the overall miss: each takes half of it
            d[k][0]=round(d[k][0]*math.exp(0.45*(step-m)+0.35*m),3)
json.dump(v,open(f"wk/{pre}-end.json","w")); print(json.dumps(v))
