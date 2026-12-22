import json,sys,collections,bisect
o=json.load(open(sys.argv[1])); d=json.load(open(sys.argv[1]+'.trace.json'))['traceEvents']
ev=sorted((e['ts']/1000,e['name'][3:]) for e in d if str(e['name']).startswith('ev:'))
print(collections.Counter(n for _,n in ev))
def near(t):
  h=any(n=='hit' and 0<=t-x<=250 for x,n in ev); s=any(n=='skill' and 0<=t-x<=250 for x,n in ev)
  return 'hit' if h else 'skill' if s else 'neither'
ts=[e['ts']/1000 for e in d if e.get('ts')]; lo,hi=min(t for t in ts if t>0),max(ts)
fr=[e['ts']/1000 for e in d if e['name'] in('FireAnimationFrame',)]
lo,hi=min(fr),max(fr); secs=collections.Counter(); t=lo
while t<hi: secs[near(t)]+=.005; t+=5
print('seconds',{k:round(v,1) for k,v in secs.items()})
agg=collections.defaultdict(lambda:collections.defaultdict(lambda:[0,0.]))
for e in d:
  if e.get('ph')=='X' and e['name'] in('RasterTask','Paint','Layerize','Commit','UpdateLayoutTree','Layout','PrePaint','MinorGC','MajorGC','FunctionCall','V8.GC_SCAVENGER','FireAnimationFrame','ImageDecodeTask','Decode Image') and lo<=e['ts']/1000<=hi:
    v=agg[e['name']][near(e['ts']/1000)]; v[0]+=1; v[1]+=e.get('dur',0)/1000
for n,a in agg.items(): print(f"{n:18}",'  '.join(f"{k}: {a[k][0]/secs[k]:.0f}/s {a[k][1]/secs[k]:.1f} ms/s" for k in('hit','skill','neither') if secs[k]))
inv=collections.defaultdict(collections.Counter)
for e in d:
  if e['name'] in('Paint',) and e.get('args',{}).get('data'):
    q=e['args']['data'].get('clip'); 
    if q: xs=q[0::2]; ys=q[1::2]; inv[near(e['ts']/1000)][(e['args']['data'].get('nodeName','?')[:60],round(max(xs)-min(xs)),round(max(ys)-min(ys)))]+=1
for k in inv: print(k,'paint',inv[k].most_common(9))
