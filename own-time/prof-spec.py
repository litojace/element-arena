"""prof-spec.py IN OUT fight|still: script-spec.py's spec; still = nobody walks, hits or casts. Also counts what stands on the stage."""
import subprocess,sys
S="/tmp/claude-0/s/880914153974/scratchpad/"
src,out,mode=sys.argv[1:]; subprocess.run(["python3",S+"ft/frame-times/script-spec.py",src,out],check=True); t=open(out).read()
def swap(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a); t=t.replace(a,b)
if mode=="still":
    swap("            dx: Math.cos(tick / 20 + i),","            dx: 0,"); swap("            dy: Math.sin(tick / 20 + i),","            dy: 0,")
    swap("            basic: true,","            basic: false,")
    i=t.index("            skill: together"); j=t.index("                : -1,",i)+len("                : -1,"); t=t[:i]+"            skill: -1,"+t[j:]
swap("JSON.stringify({ profile, raw })","JSON.stringify({ profile, raw, stage })")
swap("      (await import(\"node:fs\")).writeFileSync(","""      const stage = await page.evaluate(() => {
        const n: Record<string, number> = {};
        const walk = (o: any, where: string) => { const k = where + " " + o.type + (o.visible ? "" : " hidden"); n[k] = (n[k] ?? 0) + 1; if (o.type === "Container") o.list.forEach((c: any) => walk(c, "in a container:")); };
        for (const s of (window as any).__perfGame.scene.scenes) s.children?.list.forEach((o: any) => walk(o, "stage:"));
        return n;
      });
      (await import("node:fs")).writeFileSync(""")
open(out,"w").write(t)
