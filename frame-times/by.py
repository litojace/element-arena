"""by.py <out> [n]: vertices a frame by author, from perf-prof.sh with PROF_BY=1."""
import json,sys
d=json.load(open(f'/tmp/claude-0/s/994232672153/scratchpad/cost/{sys.argv[1]}.by.json')); n=d['n']; m=int(sys.argv[2]) if len(sys.argv)>2 else 40
print(sys.argv[1],'frames',n,'vertices',round(d['vertices']/n),'attributed',round(sum(v[1] for v in d['by'].values())/n))
for k,(c,l) in sorted(d['by'].items(),key=lambda x:-x[1][1])[:m]: print(f'{l/n:7.0f} {c/n:6.1f}  {k}')
