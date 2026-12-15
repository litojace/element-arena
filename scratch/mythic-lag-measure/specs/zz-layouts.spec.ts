import { test } from "@playwright/test";
import { openHub } from "./helpers";
// Scratch: which layouts happen in the 1.5 s after reopening the Shop at 4x CPU.
test("shop reopen layouts", async ({ browser }) => {
  test.setTimeout(300_000);
  const context = await browser.newContext({ viewport: { width: 956, height: 440 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await openHub(page);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  const open = () => page.evaluate(() => document.querySelector<HTMLElement>('.lobby-rail [data-lobby-action="shop"]')!.click());
  const close = () => page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => setTimeout(() => { document.querySelector<HTMLElement>(".ui-panel:not([data-ui-leaving]) [data-ui-close]")?.click(); done(); }))));
  await page.waitForTimeout(2500);
  await open(); await page.waitForTimeout(3000); await close(); await page.waitForTimeout(2200);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const count = async () => (await cdp.send("Performance.getMetrics")).metrics.find((m) => m.name === "LayoutCount")!.value;
  await browser.startTracing(page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.stack", "blink.user_timing"] });
  const before = await count();
  await page.evaluate(() => performance.mark("zz-open"));
  await open();
  await page.waitForTimeout(1500);
  const laidOut = (await count()) - before;
  await page.evaluate(() => performance.mark("zz-end"));
  const tr = JSON.parse((await browser.stopTracing()).toString()).traceEvents as any[];
  const t0 = tr.find((e) => e.name === "zz-open")?.ts ?? 0, t1 = tr.find((e) => e.name === "zz-end")?.ts ?? Infinity;
  const frames = tr.filter((e) => e.name === "FireAnimationFrame" && e.ts >= t0 && e.ts <= t1).length;
  const lays = tr.filter((e) => e.name === "Layout" && e.ph === "X" && e.ts >= t0 && e.ts <= t1).map((e) => {
    const st = (e.args?.beginData?.stackTrace ?? [])[0];
    return { at: Math.round((e.ts - t0) / 1000), ms: +(e.dur / 1000).toFixed(1), dirty: e.args?.beginData?.dirtyObjects, total: e.args?.beginData?.totalObjects, partial: e.args?.beginData?.partialLayout, forced: st ? `${st.functionName}@${(st.url || "").split("/").pop()?.split("?")[0]}:${st.lineNumber}` : "", root: e.args?.endData?.layoutRoots?.[0]?.nodeId ? "sub" : "" };
  });
  const inval = tr.filter((e) => (e.name === "InvalidateLayout" || e.name === "ScheduleStyleRecalculation") && e.ts >= t0 && e.ts <= t1).map((e) => { const st = (e.args?.data?.stackTrace ?? [])[0]; return `${e.name === "InvalidateLayout" ? "L" : "S"}@${Math.round((e.ts - t0) / 1000)} ${st ? st.functionName + "@" + (st.url || "").split("/").pop()?.split("?")[0] + ":" + st.lineNumber : "?"}`; });
  const by: Record<string, number> = {}; for (const i of inval) { const k = i.replace(/@\d+ /, " "); by[k] = (by[k] ?? 0) + 1; }
  const partial = tr.filter((e) => e.name === "Layout" && e.ph === "X" && e.ts >= t0 && e.ts <= t1 && e.args?.beginData?.partialLayout);
  const rootId = partial[0]?.args?.endData?.layoutRoots?.[0]?.nodeId;
  let root = "?";
  try { await cdp.send("DOM.enable"); const d = await cdp.send("DOM.describeNode", { backendNodeId: rootId }); root = `${d.node.nodeName} ${JSON.stringify(d.node.attributes ?? []).slice(0, 200)}`; } catch (e) { root = String(e).slice(0, 120); }
  const full = lays.filter((l) => !l.partial).length;
  console.log("LAYOUTS " + JSON.stringify({ laidOut, frames, partialPerFrame: partial.length, full, partialRoot: root, fullForced: lays.filter((l) => !l.partial).map((l) => `${l.at}ms ${l.forced || "frame"}`) }));

  await context.close();
});
