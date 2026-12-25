"""settle.py FILE CHOICES: settle each conflict of FILE in order.
o ours, t theirs, u ours then theirs, v theirs then ours."""
import re,sys
p,ch=sys.argv[1:3]
s=open(p,encoding="utf-8").read()
pat=re.compile(r"^<<<<<<< [^\n]*\n(.*?)^=======\n(.*?)^>>>>>>> [^\n]*\n",re.S|re.M)
n=len(pat.findall(s)); assert n==len(ch),(p,n)
it=iter(ch)
def f(m):
    c=next(it); o,t=m.group(1),m.group(2)
    return {"o":o,"t":t,"u":o+t,"v":t+o}[c]
s=pat.sub(f,s); open(p,"w",encoding="utf-8").write(s)
