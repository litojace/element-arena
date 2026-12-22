import json,sys,collections
d=json.load(open(sys.argv[1]))['traceEvents']
mk={e['name']:e['ts'] for e in d if str(e['name']).startswith('phase:')}
print({k:round((v-mk['phase:playing'])/1000) for k,v in mk.items()})
t0=mk['phase:playing']; tn={(e['pid'],e['tid']):e['args']['name'] for e in d if e['name']=='thread_name'}
b=collections.defaultdict(lambda:[0,0.0])
names=('RasterTask','ImageDecodeTask','GpuImageDecodeTask','Decode Image','DecodeImage','PaintImage','Paint','Layerize','Commit','UpdateLayerTree','RasterBufferProvider','MajorGC','MinorGC','V8.GC')
for e in d:
  if e.get('ph')!='X': continue
  t=(e['ts']-t0)/1000
  if -3000<t<3000 and (e['name'] in names or 'aster' in e['name'] or 'GC' in e['name']):
    k=(int(t//250)*250,e['name']); b[k][0]+=1; b[k][1]+=e.get('dur',0)/1000
sel=[n for n in sorted({k[1] for k in b})]
for n in sel:
  tot=sum(v[1] for k,v in b.items() if k[1]==n)
  if tot<8: continue
  print(n); print('   ',' '.join(f"{k[0]}:{v[0]}/{v[1]:.0f}" for k,v in sorted(b.items()) if k[1]==n))
