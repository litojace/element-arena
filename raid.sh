S=/tmp/claude-0/s/569699189147/scratchpad; mkdir -p $S/raw/raid; cd $1; i=0
for b in grumblecrag,tidewyrm gloomshade,somnara prismatail,emberwing storm-twins; do i=$((i+1)); RAID_SIM_WITH=sunbara RAID_SIM_JSON=$S/raw/raid/$2-$i.json npx tsx scripts/balance/raid-sim.ts 16 $b 1,4 0.35 > $S/raw/raid/$2-$i.txt & done; wait
echo "raid $2"; python3 - $2 <<'P'
import json,glob,sys,collections
R=[]
for f in glob.glob('/tmp/claude-0/s/569699189147/scratchpad/raw/raid/'+sys.argv[1]+'-?.json'):
  d=json.load(open(f)); R+=d if isinstance(d,list) else d['runs']
g=collections.defaultdict(list)
for r in R: g[r['size']].append(r)
for k,v in g.items(): print(' size',k,len(v),'won',sum(r['won'] for r in v),'downs/run',round(sum(r['downs'] for r in v)/len(v),2),'secs',round(sum(r['seconds'] for r in v)/len(v)))
P
