import re,sys
def blocks(f, fn):
    s=open(f).read(); i=[0]
    def r(m):
        i[0]+=1; return fn(i[0],m.group(1),m.group(2))
    s=re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n',r,s,flags=re.S)
    open(f,'w').write(s); print(f,i[0])
both=lambda i,a,b:a+b
def view(i,a,b):
    if i==1: return a+b
    out=b.replace('${esc(s.note)}','${esc(weekly?.note ?? s.note)}').replace('${s.gated ? " is-gate" : ""}','${s.gated && !weekly ? " is-gate" : ""}')
    assert out!=b; return out
blocks('apps/client/src/screens/spire-view.ts',view)
def ui(i,a,b):
    if i==1: return a.replace('import { spireBlessingIcon } from "./spire-art";\n','')+b
    k='<details class="raid-team-summary">'
    prize=re.search(r'\$\{nextPrizeMark\(.*?"pick-prize"\)\}',a).group(0)
    assert b.count(k)==1; return b.replace(k,prize+k)
blocks('apps/client/src/spire-ui.ts',ui)
def room(i,a,b):
    return b+'import { createWeeklyRoom } from "../spire-weekly.js";\n'
blocks('apps/server/src/handlers/new-room.ts',room)
def guide(i,a,b):
    w=re.search(r' \*\*The weekly challenge\*\*.*?(?= Data and how to add floors)',a).group(0)
    k=' Data and how to add floors'; assert b.count(k)==1
    return b.replace(k,w+k)
blocks('docs/player-guide.md',guide)
blocks('packages/shared/src/spire.ts',both)
def damage(i,a,b):
    # Golden's cards count beside the set's own scale; its Leech blessing is
    # gone, so only the challenge's rule heals by the damage dealt.
    if i==1: return b.replace('(this.floorSet?.scale?.armour ?? 1)','set.armour')
    return '''        const leech = this.floorRule?.leech ?? 0;
        if (leech && source.hp > 0) this.heal(source, dealt * leech);
'''
blocks('apps/server/src/spire.ts',damage)
