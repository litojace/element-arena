import json,subprocess,sys
S="/tmp/claude-0/s/215315732532/scratchpad/"
d,out=sys.argv[1],sys.argv[2]
L=json.load(open(f"{S}tiles/{d}/tiles.json"))
rows=[]
for slot in("entrance","victory"):
    for tier in("mythic","legendary","epic","rare","common"):
        ps=sorted([p for p in L if p["slot"]==slot and p["tier"]==tier],key=lambda p:-p["area"])
        if not ps: continue
        a=[p["area"] for p in ps]; print(slot,tier,len(ps),"area min/median/max",min(a),sorted(a)[len(a)//2],max(a))
        args=[]
        for p in ps: args+=["-label",f'{tier} {p["area"]}',f"{S}tiles/{d}/{slot}__{p['id']}.png"]
        f=f"{S}tiles/{d}-{slot}-{tier}.png"; subprocess.run(["montage",*args,"-crop","100%x55%+0+0","+repage","-tile","9x","-geometry","190x+4+2","-background","#111","-fill","white","-pointsize","11","-gravity","west","-depth","8",f]); rows.append(f)
subprocess.run(["convert",*rows,"-background","#111","-append",f"{S}{out}"])
