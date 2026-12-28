import re,sys,collections
t=re.sub(r'\x1b\[[0-9;]*[A-Za-z]','',open(sys.argv[1]).read())
d=collections.OrderedDict();cur=None
for l in t.split('\n'):
    m=re.match(r'^    Error: (ch7\S+) (\S+)$',l)
    if m: cur=m.groups();continue
    m=re.match(r'^    \+   "(.*)",?$',l)
    if m and cur:
        name=re.sub(r'-(\w+-)?(en|vi|es|zh-Hans|ja|ko)-.*','',cur[0]); lang=re.search(r'-((?:en|vi|es|zh-Hans|ja|ko)-.*)$',cur[0]).group(1)
        msg=re.sub(r'^letters (\S+) times as wide: ',r'\1 ',m.group(1).rstrip('",'))
        w=re.match(r'^(\d\.\d+) ',msg); msg2=re.sub(r'^\d\.\d+ ','',msg)
        d.setdefault((name,cur[1],msg2.split(':')[0]),collections.OrderedDict()).setdefault(lang,[]).append(w.group(1) if w else '1')
for k,v in sorted(d.items()):
    print(' '.join(k)); print('    '+'; '.join(l+' '+','.join(sorted(set(w))) for l,w in v.items()))
