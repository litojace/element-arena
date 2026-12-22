import glob,re,sys,collections
d=collections.defaultdict(list)
for f in glob.glob(sys.argv[1]+'/*-trail-*.txt'):
    s=open(f).read(); k=re.match(r'(c2-..)-trail-(\w+)-',f.split('/')[-1]).groups()
    d[k].append(list(map(int,re.search(r'stars (\d+)% / (\d+)% / (\d+)%',s).groups())))
for k in sorted(d): print(*k,[round(sum(x[i] for x in d[k])/len(d[k])) for i in range(3)])
