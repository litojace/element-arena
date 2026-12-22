import json,sys,collections
d=json.load(open(sys.argv[1])); gl=d['gl']; fr=d['fr']
t0=next(f[0] for f in fr if f[2]=='playing'); tc=next((f[0] for f in fr if f[2]=='countdown'),None)
print('countdown at',tc and tc-t0,'playing at 0')
c=collections.Counter((g[1],g[2]) for g in gl)
for k,v in sorted(c.items()): print(' ',k,v)
print('--- GL in/after countdown')
for g in gl:
  if tc and g[0]>=tc and g[2]!='sync': print('  ',g[0]-t0,*g[1:])
s=collections.Counter((g[1],g[3]) for g in gl if g[2]=='sync' and g[0]>=(tc or 0)); print('sync',dict(s))
print('frames >60:',[(f[0]-t0,f[1],f[2]) for f in fr if f[1]>60])
print('--- DOM around start')
for m in d['mut']:
  if -60<=m[0]-t0<=700: print('  ',m[0]-t0,*m[1:])
