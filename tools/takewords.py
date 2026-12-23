"""Puts the settled story lines that diff.py lists into a branch's c5 word files."""
import re,sys,pathlib
diff,root=sys.argv[1:3]
langs={'zh':'zh-Hans'}
base=pathlib.Path(root)/'apps/client/src/i18n/areas/story'
rows=re.findall(r'^(story\.\S+) (\w+)\n  now: (.*)\n  new: (.*)$',open(diff,encoding='utf8').read(),re.M)
done=0
for key,lang,now,new in rows:
    if 'ch2.' in key: continue
    p=base/f'c5-{langs.get(lang,lang)}.ts'; s=p.read_text(encoding='utf8')
    pat=re.compile(r'("'+re.escape(key)+r'":\s*)"'+re.escape(now)+'"')
    if len(pat.findall(s))!=1: print('NOT TAKEN',key,lang); continue
    p.write_text(pat.sub(lambda m:m[1]+'"'+new.replace('"','\\"')+'"',s),encoding='utf8'); done+=1
print(done,'lines taken')
