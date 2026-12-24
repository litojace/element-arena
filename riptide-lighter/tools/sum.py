import json,sys
S='/tmp/claude-0/s/872716864702/scratchpad/'
ms=lambda v:(v[0]*11.5+v[3]*39+v[4]*28)/1e6
tot=lambda r:sum(map(ms,r['by'].values()))
flash=lambda r:sum(ms(v) for k,v in r['by'].items() if '|4.90|' in k or '|4.95|' in k or '|4.97|' in k)
for l in('low','high'):
    M=None
    for n in('main','main2','old','old2','new','new2','half'):
        R=json.loads(open(f'{S}f-{n}-{l}.jsonl').readline())['rows']; e=R[1:]; N=len(e)
        w=[tot(r)-tot(R[0])-flash(r) for r in e]; f=[flash(r) for r in e]; t=[r['t_all']-R[0]['t_all'] for r in e]
        a=sum(w)/N; T=a+sum(f)/N; M=M or (T,a)
        late=[x for r,x in zip(e,w) if r['f']>=66]
        print(f"{l:4} {n:6} all {T:5.2f} ({T/M[0]:.2f}x) | flash {sum(f)/N:4.2f} | without flash {a:5.2f} ({a/M[1]:.2f}x) worst {max(w):5.1f} | after frame 66 {sum(late)/len(late):4.2f} | painted for real {sum(t)/N:5.2f} ms, idle {R[0]['t_all']:.1f}")
