import sys
def ease(k): return k**3*(k*(6*k-15)+10)
def stops(peak, color, power=1.0, n=14):
    out=[]
    for i in range(n+1):
        k=i/n; a=peak*ease(k**power)
        out.append(f"{color(a)} calc(var(--shade-from) + (var(--shade-to) - var(--shade-from)) * {k:.4f})")
    return ", ".join(out)
def css(frm, to, peak, win, loss, power=1.0, soft=False):
    c=lambda a: f"rgb(var(--shade) / {a:.4f})"
    s=f""":root[data-ui="poster"] .rx-stage {{ --shade: {win}; --shade-from: calc((100% - var(--words) - var(--safe-right)) * {frm}); --soft-from: calc((100% - var(--words) - var(--safe-right)) * 0.5); --shade-to: calc(100% - var(--words) - var(--safe-right) + {to} * var(--u)); }}
:root[data-ui="poster"] .rx.is-loss .rx-stage {{ --shade: {loss}; }}
:root[data-ui="poster"] .rx-shade {{ background: linear-gradient(90deg, {stops(peak,c,power)}); }}
"""
    if soft:
        m=stops(1,lambda a:f"rgb(0 0 0 / {a:.4f})",1.0).replace("var(--shade-from)","var(--soft-from)")
        s+=f""".rx-soft {{ position:absolute; inset:0; width:100%; height:100%; z-index:0; -webkit-mask-image: linear-gradient(90deg, {m}); mask-image: linear-gradient(90deg, {m}); }}
"""
    return s
if __name__=="__main__":
    import os,json
    S=os.environ['S']
    json.dump({"a":css(.12,46,.9,"34 21 11","22 18 46",1.25),"b":css(.12,46,.83,"34 21 11","22 18 46",1.25,True)},open(S+'/shade.json','w'))
