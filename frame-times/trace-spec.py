"""trace-spec.py IN OUT: battle-performance.spec.ts, which also keeps the browser's own trace of the sample (TRACE_OUT):
every job of the page's thread, the compositor and the painter, by name."""
import sys
src,out=sys.argv[1:]; t=open(src).read()
for a,b in (
    ('      const before = await cdp.send("Performance.getMetrics");\n','''      await browser.startTracing(page, { path: process.env.TRACE_OUT!, categories: ["devtools.timeline", "cc", "gpu", "viz", "toplevel"] });
      const before = await cdp.send("Performance.getMetrics");
'''),
    ('      await cdp.detach();\n      const raw = await page.evaluate(() => (window as any).__perf);\n','''      await browser.stopTracing();
      await cdp.detach();
      const raw = await page.evaluate(() => (window as any).__perf);
      (await import("node:fs")).writeFileSync(process.env.TRACE_OUT! + ".frames", JSON.stringify(raw.step.length));
''')):
    assert t.count(a)==1,a; t=t.replace(a,b)
open(out,"w").write(t)
