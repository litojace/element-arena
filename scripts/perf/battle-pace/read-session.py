import json,sys
for l in open(sys.argv[1]):
    r=json.loads(l); print('\n=====',r['tag'],r['level'])
    for x in r['rows']:
        print(f"-- {x['at']:12} c2d {x['c2dN']:4} = {x['c2dMB']:4} MB  drawImage/s {x['di']:5} dom {x['dom']} anims {x['anims']} top {x.get('top')} heap {x['heap']}")
        for g in x['gls']: print('     gl',g if isinstance(g,str) else f"{g['size']} on={g['on']} lost={g['lost']} tex {g['tex']} = {g['MB']} MB draws/s {g['drawsPerS']} {g['at'][:90]}")
        print('     big',' '.join(x['c2dBig'])[:400]); print('     raf',x['raf'][:6])
