# usage (from the repo root): python3 apply.py <lines.json> [chapters, e.g. c1,c2,ui]
# Puts reviewed lines into i18n/areas by key. A line whose old text has changed
# since is reported, not touched. No-break spaces stay where their words stay.
import json,re,sys,glob
data=json.load(open(sys.argv[1])); only=set(sys.argv[2].split(',')) if len(sys.argv)>2 else None
N='\u00a0'; files={}
def norm(s): return s.replace(N,' ')
def unesc(raw): return json.loads('"'+raw+'"')
def keep(old,new):
    for a,b in re.findall(r'(\S+)'+N+r'(?=(\S+))',old): new=new.replace(f'{a} {b}',f'{a}{N}{b}')
    return new
done=miss=0
for lang,rows in data.items():
    paths=[p for p in glob.glob('apps/client/src/i18n/areas/**/*.ts',recursive=True) if re.search(r'(^|/|-)'+re.escape(lang)+r'\.ts$',p)]
    for p in paths: files.setdefault(p,open(p,encoding='utf8').read())
    for r in rows:
        if only and r['part'] not in only: continue
        hit=False
        for key in r['keys']:
            pat=re.compile(r'("'+re.escape(key)+r'":\s*)"((?:[^"\\]|\\.)*)"')
            for p in paths:
                m=pat.search(files[p])
                if not m: continue
                hit=True; old=unesc(m[2])
                if norm(old)==r['new']: continue
                if norm(old)!=r['now']: print('CHANGED SINCE',lang,r['id'],key,'|',norm(old),'| reviewed:',r['now'],'| wanted:',r['new']); miss+=1; continue
                new=json.dumps(keep(old,r['new']),ensure_ascii=False).replace(N,'\\u00a0')
                files[p]=files[p][:m.start()]+m[1]+new+files[p][m.end():]; done+=1
        if not hit: print('NO KEY',lang,r['id'],r['keys']); miss+=1
for p,s in files.items(): open(p,'w',encoding='utf8').write(s)
print('changed',done,'open',miss)
