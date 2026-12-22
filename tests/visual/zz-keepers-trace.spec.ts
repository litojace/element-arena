import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
test("trace", async ({ browser }) => {
  test.setTimeout(300_000);
  const { context, page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS });
  await page.evaluate(() => { const s = document.createElement("style"); s.id = "fr"; document.head.append(s); });
  await page.waitForTimeout(3000);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const states: Record<string, string> = { none: "#lobby-keepers{display:none!important}", all: "", wc: ".den-keepers .dk-view.is-on :is(.dk-part,.dk-group,.dk-do,.dk-in){will-change:transform,opacity}", wcp: ".den-keepers .dk-view.is-on :is(.dk-part){will-change:transform,opacity}" };
  const sum: Record<string, Record<string, number>> = {}; const fr: Record<string, number> = {};
  for (let round = 0; round < 3; round++) for (const [name, css] of Object.entries(states)) {
    await page.evaluate((c) => (document.getElementById("fr")!.textContent = c), css); await page.waitForTimeout(600);
    const ev: any[] = []; const on = (e: any) => ev.push(...e.value); cdp.on("Tracing.dataCollected", on);
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["devtools.timeline", "blink", "cc", "viz", "blink.animations"] } } as any);
    await page.waitForTimeout(6000);
    const done = new Promise((r) => cdp.once("Tracing.tracingComplete", r)); await cdp.send("Tracing.end"); await done; cdp.off("Tracing.dataCollected", on);
    const names = new Map(ev.filter((e) => e.name === "thread_name").map((e) => [e.pid + ":" + e.tid, e.args.name]));
    const S = (sum[name] ??= {});
    // Self time per event name on each thread.
    const by = new Map<string, any[]>(); for (const e of ev) if (e.ph === "X") { const k = e.pid + ":" + e.tid; (by.get(k) ?? by.set(k, []).get(k)!).push(e); }
    for (const [k, list] of by) { const th = names.get(k) ?? k; list.sort((a, b) => a.ts - b.ts || b.dur - a.dur); const st: any[] = []; for (const e of list) { while (st.length && st.at(-1).ts + st.at(-1).dur <= e.ts) st.pop(); if (st.length) S[th + "|" + st.at(-1).name] -= e.dur; S[th + "|" + e.name] = (S[th + "|" + e.name] ?? 0) + e.dur; st.push(e); } }
    fr[name] = (fr[name] ?? 0) + ev.filter((e) => e.name === "FireAnimationFrame" && e.ph === "X").length;
  }
  console.log(JSON.stringify(fr));
  const keys = [...new Set(Object.values(sum).flatMap((s) => Object.keys(s)))].map((k) => [k, ...Object.keys(states).map((n) => (sum[n][k] ?? 0) / 1000 / 18)] as any[]).filter((r) => Math.max(...r.slice(1)) > 4).sort((a, b) => Math.abs(b[2] - b[1]) - Math.abs(a[2] - a[1]));
  console.log("ms per second: none all wc wcp\n" + keys.slice(0, 34).map((r) => `${r[0].slice(0, 70).padEnd(72)} ${r.slice(1).map((v: number) => v.toFixed(1).padStart(7)).join("")}`).join("\n"));
  await context.close();
});
