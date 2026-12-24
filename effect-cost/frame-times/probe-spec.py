"""probe-spec.py SPEC: rewrites a spec made by countdown-spec.py so that it writes every live frame to PROBE_OUT:
[start, script end, paint end, server time, draws, vertices, bytes sent to buffers, texture uploads, blend changes].
With PROBE_SYNC=1 each frame waits for its own painting (readPixels), so paint time stands apart from the rest."""
import sys
p = sys.argv[1]; t = open(p).read()
for old, new in (
    ("          step(time, delta);\n", """          const P = (w.__probe ??= []), row: any = (w.__row = { buf: 0, tex: 0, blend: 0 });
          step(time, delta);
          const scripted = performance.now();
          if (w.__probeSync) game.renderer.gl.readPixels(0, 0, 1, 1, 6408, 5121, new Uint8Array(4));
          P.push([start, scripted, performance.now(), w.__simulation?.time ?? 0, w.__gpuFrame?.drawCalls ?? 0, w.__gpuFrame?.vertices ?? 0, row.buf, row.tex, row.blend]);
"""),
    ("          gl.bindTexture = function (", """          for (const [k, f] of [["bufferData", (a: any[]) => (w.__row && (w.__row.buf += a[1]?.byteLength ?? 0))], ["bufferSubData", (a: any[]) => (w.__row && (w.__row.buf += a[2]?.byteLength ?? 0))], ["texImage2D", () => w.__row && w.__row.tex++], ["texSubImage2D", () => w.__row && w.__row.tex++], ["blendFunc", () => w.__row && w.__row.blend++]] as [string, any][]) {
            const real = (gl as any)[k];
            (gl as any)[k] = function (...a: any[]) { f(a); return real.apply(this, a); };
          }
          w.__probeSync = PROBE_SYNC;
          gl.bindTexture = function ("""),
    ("      if (GPU)\n        await snap(page, info,", """      if (process.env.PROBE_OUT) (await import("node:fs")).writeFileSync(process.env.PROBE_OUT, JSON.stringify(await page.evaluate(() => ({ from: (window as any).__fightStarted, rows: (window as any).__probe }))));
      if (GPU)
        await snap(page, info,"""),
):
    if t.count(old) != 1: sys.exit(f"probe-spec: {p} has {t.count(old)} of: {old}")
    t = t.replace(old, new)
import os
t = t.replace("PROBE_SYNC;", ("true" if os.environ.get("PROBE_SYNC") == "1" else "false") + ";")
open(p, "w").write(t)
