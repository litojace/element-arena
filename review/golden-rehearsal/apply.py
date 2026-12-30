# apply.py: the final scales, Hard's zones and parties, and the bots' card picks, onto a tree with golden joined
import json,re,subprocess,sys
R=sys.argv[1]
subprocess.run(["python3",R+"/scales.py",open(R+"/scales-final.json").read()],check=True)
f='packages/shared/src/spire-weekly.ts'; s=open(f).read()
rows=''.join('  %s: { power: %s, armour: %s },\n'%(k,*x.split(',')) for k,x in (e.split(':') for e in open(R+'/hard-zones.txt').read().split()))
s,n=re.subn(r'(const HARD_ZONE_SCALE[^\n]*\n).*?(\};)',lambda m:m.group(1)+rows+m.group(2),s,count=1,flags=re.S); assert n==1
s,n=re.subn(r'(const HARD_PARTY_POWER = )\[.*?\]',r'\1[1, 1.14, 1.24, 1.65]',s); assert n==1
open(f,'w').write(s)
