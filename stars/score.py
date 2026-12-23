import json,glob,sys,collections as C
L=sys.argv[1]
G=C.defaultdict(list)
for f in glob.glob(f'/tmp/claude-0/s/423786347213/scratchpad/facts/{L}-*.jsonl'):
    for l in open(f):
        try: x=json.loads(l)
        except: continue
        G[x['stage']].append(x)
def p(st,name,fn):
    g=G[st]; print(f"{st} {L:6} {name:28} {100*sum(bool(x['won'] and fn(x)) for x in g)/len(g):5.1f}%  n={len(g)}")
W=lambda x:[r for r in x['rounds'] if r['won']]
def go(st,d):
    if not G[st]: return
    for n,f in d.items(): p(st,n,f)
    print()
rng=lambda n,fs,f:{f'{n} {k}':(lambda x,k=k:f(x,k)) for k in fs}
clear={'clear':lambda x:1}; nd={'no-down':lambda x:x['downs']==0}
go('c2-t1',{**clear,**rng('under',[100,90,80,70],lambda x,k:x['seconds']<=k),**rng('hazardOnEnemy',[1,2,3],lambda x,k:x['hazardOnFoes']>=k)})
go('c2-t2',{**clear,'every-round':lambda x:all(r['won'] for r in x['rounds']),**rng('gems',[2,3,4],lambda x,k:any(r['deeds']['gemsBanked']>=k for r in x['rounds']))})
go('c2-t3',{**clear,**nd,**rng('eachwave',[28,32,36,40,45],lambda x,k:x['waves'] and max(x['waves'])<=k)})
go('c2-t4',{**clear,'every-round':lambda x:all(r['won'] for r in x['rounds']),**rng('below',[.7,.75,.8,.85,.9],lambda x,k:any(1-r['lowest']>k for r in W(x)))})
go('c2-t5',{**clear,**nd,'ally tidefin':lambda x:not x['allyDowns'].get('tidefin'),**rng('answer',[4,5,6,7,8,9,10,12],lambda x,k:x['borrowedAnswers']>=k),**rng('under',[45,50,55,60,70],lambda x,k:x['seconds']<=k)})
go('c2-t8',{**clear,**nd,**rng('pillars',[3,4,5,6,7,8],lambda x,k:x['pillars']>=k),'first-try':lambda x:x['phaseMisses']==0,'feat':lambda x:x['keeperFeat'],'team-no-down':lambda x:x['downs']==0 and not sum(x['allyDowns'].values()),'allies-no-down':lambda x:not sum(x['allyDowns'].values()),**rng('under',[110,120,130,140,150,160],lambda x,k:x['seconds']<=k),**rng('ult',[6,8,10,12,14],lambda x,k:x['ultimatesLanded']>=k),**rng('riptide<=',[0,1,2],lambda x,k:x['deeds']['skillHits'].get('riptide-wave',0)<=k),**rng('strands',[4,6,8],lambda x,k:x['strands']>=k),'nodash':lambda x:x['deeds']['dashes']==0})
go('c2-s1',{**clear,'ally mossloth':lambda x:not x['allyDowns'].get('mossloth'),'team-ults':lambda x:any(r['playerUltimates'] and all(r['allyUltimates']) for r in W(x))})
go('c2-s2',{**clear,**nd,**rng('orbs',[4,5,6,7,8,9,10,11,12],lambda x,k:x['deeds']['orbs']>=k)})
