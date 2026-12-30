# iter.sh <name> <seed> <python edits on v> <hard zones "2:p,a 7:p,a">: scales, then Normal and Hard alone, 448 climbs each
S=/tmp/claude-0/s/284782621138/scratchpad; cd $S/wt; export SPIRE_WEEKLY_PICKS=person
python3 - "$1" "$3" "$4" <<'P'
import json,sys,re,subprocess
S='/tmp/claude-0/s/284782621138/scratchpad/'; name,ed,hz=sys.argv[1:]
v=json.load(open(S+'cur.json')); z,r=v["zone"],v["rule"]; exec(ed); json.dump(v,open(S+'cur.json','w')); json.dump(v,open(S+name+'.json','w'))
subprocess.run(["python3","/home/user/element-arena/review/golden-rehearsal/scales.py",json.dumps(v)],check=True)
f='packages/shared/src/spire-weekly.ts'; s=open(f).read()
rows=''.join('  %s: { power: %s, armour: %s },\n'%(k,*x.split(',')) for k,x in (e.split(':') for e in hz.split()))
s=re.sub(r'(const HARD_ZONE_SCALE[^\n]*\n).*?(\};)',lambda m:m.group(1)+rows+m.group(2),s,count=1,flags=re.S); open(f,'w').write(s)
P
for d in normal hard; do bash $S/mr.sh $1-$d human 1 8 $d $2 > $S/$1-$d.txt 2>&1; done
paste -d'|' <(grep -hE "^\| [a-z]" $S/$1-normal.txt | cut -d'|' -f2-5) <(grep -hE "^\| [a-z]" $S/$1-hard.txt | cut -d'|' -f4-5)
