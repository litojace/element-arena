"""countdown-spec.py IN OUT: battle-performance.spec.ts with the squad of PERF_HEROES, whose match opens in
its countdown (where moves-2-0 rehearses its effects) and is let go once the rehearsal, if any, is over."""
import sys
src, out = sys.argv[1:]
t = open(src).read()
for old, new in (
    ('process.env.PERF_SQUAD === "heavy"', "process.env.PERF_HEROES"),
    ('? ["pyranda", "sunbara", "mystowl", "coilemur"]', '? process.env.PERF_HEROES.split(",")'),
    ('        a.start();\n        a.phase = "playing";', '        a.start();\n        a.phase = "countdown";'),
    ('        w.__startGpuFight = () => {\n', '        w.__startGpuFight = () => {\n          a.phase = "playing";\n'),
    ('    await page.evaluate(() => (window as any).__startGpuFight());', '''    await page.waitForTimeout(1500);
    const rehearsed = await page.waitForFunction(() => {
      const r = (window as any).__perfGame.scene.getScene("arena").rehearsal;
      if (!r) return "none here";
      return r.frames > 0 && !r.waiting.length && !r.on && `${r.frames} frames`;
    }, undefined, { timeout: 60_000 });
    console.log("REHEARSED", await rehearsed.jsonValue());
    await page.evaluate(() => (window as any).__startGpuFight());'''),
):
    if t.count(old) != 1:
        sys.exit(f"countdown-spec: {src} has {t.count(old)} of: {old}")
    t = t.replace(old, new)
open(out, "w").write(t)
