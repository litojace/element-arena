import re,collections,json,sys,datetime
T=collections.OrderedDict()
for l in open(sys.argv[1],errors="ignore"):
    m=re.search(r"(\d{4}-\d\d-\d\dT[\d:.]+Z)",l); r=re.search(r"for deoptimization, reason: ([^\]]+)\]",l)
    if m and r and "debugger" not in r[1]: k=datetime.datetime.fromisoformat(m[1].replace("Z","+00:00")).timestamp(); T.setdefault(round(k,1),collections.Counter())[r[1].replace("dependent ","")]+=1
    if "REAL {" in l:
        ev=[(t/1000,w) for t,w in json.loads(l[l.index("REAL {")+5:])["ev"]]; z=ev[0][0]
        ev+=[(k,"   thrown away: "+str(dict(c))) for k,c in T.items() if sum(c.values())>=10]; T.clear()
        print("--"); [print(f"{t-z:7.1f} {w}") for t,w in sorted(ev)]
