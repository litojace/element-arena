#!/bin/bash
# perf-prof.sh <wt> <port> <heroes> <level> <out>: the performance spec's fight with a CPU profile and vertices by author.
S=/tmp/claude-0/s/994232672153/scratchpad; cd $S/$1; export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome PERF_GPU=1 PERF_SECONDS=${PERF_SECONDS:-12} PERF_QUALITY=$4 PERF_HEROES=$3 VISUAL_PORT=$2 PROF_OUT=$S/cost/$5 ROOT=$S/$1
python3 - <<'P'
import re
s=open('tests/visual/battle-performance.spec.ts').read()
s=s.replace('process.env.PERF_SQUAD === "heavy"','process.env.PERF_HEROES').replace('? ["pyranda", "sunbara", "mystowl", "coilemur"]','? process.env.PERF_HEROES.split(",")')
a='      await page.waitForTimeout(SECONDS * 1000);\n      const after'
assert s.count(a)==1
s=s.replace(a,'''      if (process.env.PROF_BY) await page.evaluate(async (root) => {
        const { drawnPoints } = await import("/@fs" + root + "/apps/client/src/graphics-list/drawn-points.ts" as string).catch(() => ({ drawnPoints: () => 0 }));
        const { meshOf } = await import("/@fs" + root + "/apps/client/src/graphics-list/stills.ts" as string).catch(() => ({ meshOf: () => undefined }));
        const { StillDrawings } = await import("/@fs" + root + "/apps/client/src/graphics-list/still-drawings.ts" as string).catch(() => ({ StillDrawings: undefined }));
        const { BandShape } = await import("/@fs" + root + "/apps/client/src/graphics-list/band-shape.ts" as string).catch(() => ({ BandShape: undefined }));
        const w = window as any; w.__by = {}; w.__frames = 0;
        const g = w.__perfGame, scenes = g.scene.scenes; let P: any;
        for (const s of scenes) for (const o of s.children?.list ?? []) if (o.commandBuffer) P ??= Object.getPrototypeOf(o);
        while (!Object.prototype.hasOwnProperty.call(P, "fillEllipse")) P = Object.getPrototypeOf(P);
        const who = () => { const l = new Error().stack!.split("\\n").slice(3).filter((l) => l.includes("/apps/client/src/") && !/graphics-|fx-engine|fx-kits|battle-curves/.test(l)).slice(0, 1).map((l) => { const m = l.match(/([\\w-]+)\\.ts[^:]*:(\\d+)/), f = l.trim().match(/^at (\\S+)/); return (f && !f[1].startsWith("http") ? f[1] : ".") + " " + m?.[1] + ":" + m?.[2]; }); return l.join(" < "); };
        let deep = 0;
        for (const k of Object.getOwnPropertyNames(P).filter((k) => /^(fill|stroke|line|arc|slice)/.test(k) && !/Style/.test(k) && typeof P[k] === "function")) {
          const f = P[k]; P[k] = function (...a: any[]) { const from = this.commandBuffer.length; deep++; const r = f.apply(this, a); deep--; if (deep) return r;
            const key = who(), e = (w.__by[key] ??= [0, 0]); e[0]++; e[1] += drawnPoints({ commandBuffer: this.commandBuffer.slice(from) } as any) * (/stroke|line/.test(k) ? 6 : 3); return r; };
        }
        for (const [C, m, tag] of [[StillDrawings, "put", "STILL "], [BandShape, "fill", "BAND "]] as any[]) if (C) { const f = C.prototype[m]; C.prototype[m] = function (g: any, ...a: any[]) { const from = g.commandBuffer.length; deep++; const r = f.call(this, g, ...a); deep--; if (deep) return r; const key = tag + who(), e = (w.__by[key] ??= [0, 0]); e[0]++; e[1] += drawnPoints({ commandBuffer: g.commandBuffer.slice(from) } as any) * 3; return r; }; }
        const was = P.renderWebGL; w.__lay = {};
        P.renderWebGL = function (r: any, src: any, cam: any, m: any) { const p = r.pipelines.get("MultiPipeline"), n0 = w.__gpuFrame?.vertices ?? 0, c0 = p.vertexCount; was.call(this, r, src, cam, m); const n = (w.__gpuFrame?.vertices ?? 0) - n0 + p.vertexCount - c0; const k = src.scene.sys.settings.key + " d" + Math.round(src.depth * 10) / 10 + " b" + src.blendMode; w.__lay[k] = (w.__lay[k] ?? 0) + n; };
        }, process.env.ROOT!);
      else { await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 100 }); await cdp.send("Profiler.start"); }
      await page.waitForTimeout(SECONDS * 1000);
      { const { writeFileSync } = await import("node:fs");
        if (process.env.PROF_BY) writeFileSync(process.env.PROF_OUT + ".by.json", JSON.stringify(await page.evaluate(() => { const w = window as any; return { by: w.__by, lay: w.__lay, n: w.__perf.gpu.length, vertices: w.__perf.gpu.reduce((a: number, b: any) => a + b.vertices, 0) }; })));
        else writeFileSync(process.env.PROF_OUT + ".cpuprofile", JSON.stringify((await cdp.send("Profiler.stop")).profile)); }
      const after''')
open('tests/visual/zz-perf-prof.spec.ts','w').write(s)
P
npx playwright test --config tests/visual/playwright.config.ts tests/visual/zz-perf-prof.spec.ts -g pvp4 --trace off --workers=1 --reporter=line --output $S/pwout/pp > $S/cost/$5.log 2>&1; echo "$5 exit $?"; rm tests/visual/zz-perf-prof.spec.ts
