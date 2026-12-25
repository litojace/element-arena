import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openPlaza } from "../../../tests/visual/helpers";
import { PHONE } from "./phone";
import { servedWith } from "./runner";
const ARM = process.env.ARM!;
test("forced", async ({ browser }) => {
  const c = await browser.newContext({ ...PHONE, deviceScaleFactor: 1 }), page = await c.newPage();
  await page.addInitScript(() => localStorage.setItem("ea-graphics", "high"));
  if (ARM === "noahead") await servedWith(page, "plaza-scene.ts", "paintRigsAhead(PLAZA_CAST_LOOKS)", "void 0");
  await openPlaza(page);
  const cdp = await c.newCDPSession(page), out: any[] = [];
  const sum = (ev: any[]) => ev.filter((e) => e.ph === "X" && e.name === "MajorGC").map((e) => +(e.dur / 1000).toFixed(0));
  for (const wait of [30, 60, 60]) {
    await page.waitForTimeout(wait * 1000);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    for (const which of ["first", "again"]) {
      await browser.startTracing(page, { categories: ["devtools.timeline", "v8"] });
      await cdp.send("HeapProfiler.collectGarbage");
      const t = JSON.parse((await browser.stopTracing()).toString());
      out.push([which, sum(t.traceEvents ?? t)]);
    }
    const m = (await cdp.send("Performance.enable"), await cdp.send("Performance.getMetrics")).metrics as any[];
    const v = (n: string) => m.find((x) => x.name === n)?.value;
    out.push({ docs: v("Documents"), nodes: v("Nodes"), heapMB: Math.round(v("JSHeapUsedSize") / 1e6) });
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  }
  const line = JSON.stringify({ arm: ARM, out }); console.log(line); appendFileSync(process.env.OUT!, line + "\n");
  await c.close();
});
