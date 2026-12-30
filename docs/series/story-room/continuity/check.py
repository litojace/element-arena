import sys
R=[l.rstrip('\n').split('\t') for l in open(sys.argv[1])];h=R[0];bad=0;st={};order=[]
for r in R[1:]:
    assert len(r)==len(h),r
    d=dict(zip(h,r)); st[(d['shot'],d['at'],d['who'])]=d
    if d['shot'] not in order: order.append(d['shot'])
K=h[3:11]
for a,b in zip(order,order[1:]):
    for (s,p,w),d in list(st.items()):
        if s==a and p=='end':
            e=st[(b,'start',w)]
            for k in K:
                if d[k]!=e[k]: bad+=1;print(a,b,w,k,d[k],e[k])
for s in order:
    for (q,p,w),d in st.items():
        if q==s and p=='end':
            e=st[(s,'start',w)];c=[k for k in K if d[k]!=e[k]]
            if c and not d['how_seen']: bad+=1;print('unseen',s,w,c)
            if w in('Cindrake','Mossloth','Voltkit','Pyranda') and d['x']!=e['x'] and abs(float(d['x'])-float(e['x']))>1.5: print('far',s,w,e['x'],d['x'],d['how_seen'][:70])
print(len(order),'shots',len(R)-1,'rows',bad,'faults')
