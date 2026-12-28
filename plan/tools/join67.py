"""Settle chapter 6 (theirs) with chapter 7 (ours): both, chapter 6 first."""
import re,subprocess
files=subprocess.check_output(['git','diff','--name-only','--diff-filter=U'],text=True).split()
def settle(f):
    def r(m):
        o,t=m.group(1),m.group(2)
        if f.endswith('releases.ts'): return o
        if f.endswith('comic-bubble-over.ts'):
            return t.replace('"ch6."]','"ch6.", "ch7."]')
        if f.endswith('trail-props.ts') and 'PeaksKind;' in t: t=t.replace(';','')
        if f.endswith('trail-scenes.ts'):
            if t.startswith(' * (docs'):
                return t.replace("(docs/story/chapter-6.md there).","(docs/story/chapter-6.md), chapter 7's Coilworks'\n * (docs/story/chapter-7.md there).")
            t=t.replace('"skyTerrace";','"skyTerrace"')
        if f.endswith('story-trail.md'): o=o.replace("(chapter 7).","(chapters 6 and 7).")
        return t+o
    s=open(f).read()
    s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',r,s,flags=re.S)
    assert '<<<<<<<' not in s and '>>>>>>>' not in s,f
    open(f,'w').write(s)
for f in files: settle(f)
