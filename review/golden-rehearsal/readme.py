import re
s=open('README.md').read()
def j(m):
    a,b=m.group(1),m.group(2); w=re.search(r' Each Monday .*',a).group(0); return b.rstrip('\n')+w+'\n'
s,n=re.subn(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',j,s,flags=re.S); assert n==1; open('README.md','w').write(s)
