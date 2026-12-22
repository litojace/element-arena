import glob,re,collections,sys
d=collections.defaultdict(lambda:[0,0,0])
for f in glob.glob(sys.argv[1]+'/*.txt'):
    k=re.sub(r'-\d+\.txt$','',f.split('/')[-1]); m=re.search(r'wins (\d+)/(\d+).*win time (\S+) s',open(f).read())
    if not m: print('?',f); continue
    w,n=int(m[1]),int(m[2]); x=d[k]; x[0]+=w; x[1]+=n; x[2]+=w*(0 if m[3]=='-' else int(m[3]))
for k in sorted(d):
    w,n,t=d[k]; print(f'{k:32} {w}/{n} {100*w/n:.0f}% {t/max(1,w):.0f}s')
