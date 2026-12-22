import json,sys
for f in sys.argv[1:]:
  d=json.load(open(f+'.json.trace.json'))['traceEvents']; mk={e['name']:e['ts'] for e in d if str(e['name']).startswith('phase:')}; t0=mk['phase:playing']
  def w(n,a,b): x=[e for e in d if e.get('ph')=='X' and e['name']==n and a<=(e['ts']-t0)/1000<b]; return f"{len(x)}/{sum(e['dur'] for e in x)/1000:.0f}ms"
  print(f,' '.join(f"{n}: before {w(n,-1300,-300)} start {w(n,-100,900)} later {w(n,2000,3000)}" for n in('RasterTask','Paint','Layerize')))
