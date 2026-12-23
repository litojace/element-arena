"""frames.py A.log [B.log ...]: one line a run, from the BATTLE_PROFILE that frames.sh leaves in its log."""
import json,re,sys
for f in sys.argv[1:]:
    m=re.search(r'BATTLE_PROFILE (\{.*\})',open(f,errors='ignore').read())
    if not m: print(f,'no numbers'); continue
    j=json.loads(m.group(1)); s,i,g=j['frameStepMs'],j['frameIntervalMs'],j['gpu']
    print(f"{f}: script a frame p50 {s['p50']} p95 {s['p95']} mean {s['mean']} ms; between frames p50 {i['p50']} ms; frames {s['n']}; vertices {g['vertices']['mean']:.0f}; draw calls {g['drawCalls']['mean']:.1f}; glow {g['glow']['mean']}; particles {g['particles']['mean']:.0f}")
