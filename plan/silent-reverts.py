# For each cleanly merged file of mine: lines the merge takes away that none of my own commits took away.
import subprocess,sys,collections
def g(*a): return subprocess.run(['git',*a],capture_output=True,text=True,errors='replace').stdout
base,branch,sess=sys.argv[1:4]
own=set(g('log','--no-merges','--format=%H','--grep='+sess,f'{base}..{branch}').split())
for f in open(sys.argv[4]).read().split('\n'):
    if not f or f.endswith('.webp'): continue
    gone=[l[1:] for l in g('diff','-U0','HEAD','--',f).splitlines() if l.startswith('-') and not l.startswith('---')]
    mine=collections.Counter()
    for c in own: 
        for l in g('show','--format=','-U0',c,'--',f).splitlines():
            if l.startswith('-') and not l.startswith('---'): mine[l[1:].strip()]+=1
    new=collections.Counter(l[1:].strip() for l in g('diff','-U0','HEAD','--',f).splitlines() if l.startswith('+'))
    odd=[l for l in gone if l.strip() and not mine[l.strip()] and not new[l.strip()]]
    if odd: print(f'{len(odd):4} {f}\n       '+'\n       '.join(x.strip()[:110] for x in odd[:6]))
