"""script-spec.py IN OUT: battle-performance.spec.ts, which also keeps where the script's time went while it sampled:
a processor profile (PROFILE=cpu) or what was allocated (PROFILE=heap), in PROFILE_OUT, with every frame's own times."""
import sys
src,out=sys.argv[1:]; t=open(src).read()
for a,b in (
    ('      const before = await cdp.send("Performance.getMetrics");\n','''      const before = await cdp.send("Performance.getMetrics");
      const heapToo = process.env.PROFILE === "heap";
      if (heapToo) await cdp.send("HeapProfiler.startSampling", { samplingInterval: 8192, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true } as any);
      else {
        await cdp.send("Profiler.enable");
        await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
        await cdp.send("Profiler.start");
      }
'''),
    ('      await cdp.detach();\n      const raw = await page.evaluate(() => (window as any).__perf);\n','''      const { profile } = heapToo ? await cdp.send("HeapProfiler.stopSampling") : ((await cdp.send("Profiler.stop")) as any);
      await cdp.detach();
      const raw = await page.evaluate(() => (window as any).__perf);
      (await import("node:fs")).writeFileSync(process.env.PROFILE_OUT!, JSON.stringify({ profile, raw }));
''')):
    assert t.count(a)==1,a; t=t.replace(a,b)
open(out,"w").write(t)
