import re,sys,json
# scales.py <json {"base":[p,a],"zone":{..},"rule":{..},"hard":[p,a]}> : writes the scales into the rehearsal
v=json.loads(sys.argv[1]); f='packages/shared/src/spire-weekly.ts'; s=open(f).read()
row=lambda k,x:f'  {k}: {{ power: {x[0]}, armour: {x[1]} }},\n'
s=re.sub(r'(const BASE_SCALE: Scale = ).*?;',lambda m:m.group(1)+f'{{ power: {v["base"][0]}, armour: {v["base"][1]} }};',s,count=1)
s=re.sub(r'(const ZONE_SCALE[^\n]*\n).*?(\n?\};)',lambda m:m.group(1)+''.join(row(k,x) for k,x in v["zone"].items())+'};',s,count=1,flags=re.S)
s=re.sub(r'(const RULE_SCALE[^\n]*\n).*?(\n?\};)',lambda m:m.group(1)+''.join(row(json.dumps(k) if '-' in k else k,x) for k,x in v["rule"].items())+'};',s,count=1,flags=re.S)
s=re.sub(r'(\n  hard: ).*?,\n\};',lambda m:m.group(1)+f'{{ power: {v["hard"][0]}, armour: {v["hard"][1]} }},\n}};',s,count=1)
open(f,'w').write(s)
