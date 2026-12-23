"""profile.py A.cpuprofile [B.cpuprofile ...]: time by function, own and with what it calls, effects apart."""
import json,sys,collections
for tag in sys.argv[1:]:
    p=json.load(open(tag));N={n['id']:n for n in p['nodes']}
    self_=collections.Counter()
    for i,d in zip(p['samples'],p['timeDeltas']): self_[i]+=d/1000
    par={c:n['id'] for n in p['nodes'] for c in n.get('children',[])}
    def name(n): c=n['callFrame'];return c['url'].split('?')[0].split('/src/')[-1].split('/node_modules/')[-1]+':'+(c['functionName'] or '?'+str(c['lineNumber']))
    S=collections.Counter();I=collections.Counter()
    for i,t in self_.items():
        S[name(N[i])]+=t; seen=set(); j=i
        while j: 
            k=name(N[j])
            if k not in seen: seen.add(k); I[k]+=t
            j=par.get(j)
    print('==',tag,'total',round(sum(self_.values())),'ms; idle',round(S.get(':(idle)',0)))
    print(' self:',*[f'{v:.0f} {k}' for k,v in S.most_common(16)],sep='\n   ')
    print(' inclusive, effects:',*[f'{v:.0f} {k}' for k,v in I.most_common(400) if any(x in k for x in('skill-fx','fx-','ultimate-fx','skill-effects','graphics')) ][:45],sep='\n   ')
