/** Every full collection of a whole visit at the pitch: when, how long, what of it. */
import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openPlaza } from "../../../tests/visual/helpers";
import { PHONE } from "./phone";
import { servedWith, standAt, wander } from "./runner";
const ARM = process.env.ARM!, TOD = process.env.TOD === "night" ? 0.95 : 0.42;
test("visit", async ({ browser }) => {
  const c = await browser.newContext({ ...PHONE, deviceScaleFactor: Number(process.env.DPR ?? 1) }), page = await c.newPage();
  await page.addInitScript(() => {
    localStorage.setItem("ea-graphics", "high");
    const w = window as any, real = createImageBitmap.bind(window), open = new Map<ImageBitmap, number>();
    w.__open = open; w.__svgs = 0;
    w.createImageBitmap = async (...a: any[]) => { const b = await (real as any)(...a); open.set(b, b.width * b.height); return b; };
    const close = ImageBitmap.prototype.close;
    ImageBitmap.prototype.close = function () { open.delete(this); close.call(this); };
    const src = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src")!;
    Object.defineProperty(HTMLImageElement.prototype, "src", { ...src, set(v) { if (String(v).startsWith("data:image/svg")) w.__svgs++; src.set!.call(this, v); } });
  });
  if (ARM === "noahead") await servedWith(page, "plaza-scene.ts", "paintRigsAhead(PLAZA_CAST_LOOKS)", "void 0");
  if (process.env.KEEP_TO) await servedWith(page, "plaza-rig.ts", "const KEEP = 48", `const KEEP = ${process.env.KEEP_TO}`);
  await openPlaza(page);
  await page.evaluate((t) => { const w = window as any; w.__plaza.setTod(t); setInterval(() => w.__plaza.setTod(t), 2000); }, TOD);
  const cdp = await c.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await browser.startTracing(page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "v8", "toplevel", "disabled-by-default-v8.gc", "__metadata"] });
  await page.evaluate(() => performance.mark("visit"));
  await standAt(page, 2280, 900);
  await wander(page, Number(process.env.VISIT ?? 100));
  const held = await page.evaluate(() => { const w = window as any, o = w.__open as Map<ImageBitmap, number>; return { bitmaps: o.size, mb: +([...o.values()].reduce((a, b) => a + b, 0) * 4 / 1048576).toFixed(1), svgs: w.__svgs }; });
  const t = JSON.parse((await browser.stopTracing()).toString()), ev = t.traceEvents ?? t;
  const names = ev.filter((e: any) => e.name === "thread_name" && e.args?.name === "CrRendererMain").map((e: any) => e.pid + "/" + e.tid);
  const count: Record<string, number> = {};
  for (const e of ev) if (e.name === "FireAnimationFrame") count[e.pid + "/" + e.tid] = (count[e.pid + "/" + e.tid] ?? 0) + 1;
  const main = names.sort((a: string, b: string) => (count[b] ?? 0) - (count[a] ?? 0))[0];
  const m = ev.filter((e: any) => e.ph === "X" && e.pid + "/" + e.tid === main), t0 = m.reduce((a: number, e: any) => Math.min(a, e.ts), Infinity);
  const gcs = m.filter((e: any) => e.name === "MajorGC").map((e: any) => {
    const inside = (n: string) => +(m.filter((x: any) => x.name === n && x.ts >= e.ts && x.ts < e.ts + e.dur).reduce((a: number, x: any) => a + x.dur, 0) / 1000).toFixed(0);
    return { ts: e.ts, at: +((e.ts - t0) / 1e6).toFixed(0), ms: +(e.dur / 1000).toFixed(0), dom: inside("V8.GC_HEAP_EMBEDDER_TRACING_EPILOGUE"), before: Math.round((e.args?.usedHeapSizeBefore ?? 0) / 1e6), after: Math.round((e.args?.usedHeapSizeAfter ?? 0) / 1e6) };
  });
  const long = m.filter((e: any) => /RunTask$/.test(e.name) && e.name !== "ThreadControllerImpl::RunTask" && e.dur > 50000);
  const tasks = long.map((e: any) => Math.round(e.dur / 1000) + (gcs.some((g: any) => Math.abs(g.ts - e.ts) < e.dur && g.ts >= e.ts) ? "gc" : ""));
  const line = JSON.stringify({ arm: ARM, keep: process.env.KEEP_TO, tod: process.env.TOD ?? "day", ...held, gcs, long: tasks.length, tasks: tasks.sort((a: string, b: string) => parseInt(b) - parseInt(a)).slice(0, 6) });
  console.log(line); appendFileSync(process.env.OUT!, line + "\n");
  await c.close();
});
