import re
D='/tmp/claude-0/s/273782550769/scratchpad/comic/apps/client/src/story/comic/chapters/chapter-3-'
def lay(f,line,l,r,t):
    """Where one line's bubble wishes to stand."""
    p=D+f+'.ts'; s=open(p).read()
    s,n=re.subn(r'(line: "story\.ch3\.'+re.escape(line)+r'",(?:\n\s+voice: "\w+",)?\n\s+left: )[\d.]+(,\n\s+right: )[\d.]+(,\n\s+top: )[\d.]+',lambda m:f'{m[1]}{l}{m[2]}{r}{m[3]}{t}',s); assert n==1,(line,n)
    open(p,'w').write(s)
def sw(f,a,b,n=1,start=None):
    p=D+f+'.ts'; s=open(p).read(); k=s.index(start) if start else 0
    assert s[k:].count(a)>=n,(f,a); open(p,'w').write(s[:k]+s[k:].replace(a,b,n))
