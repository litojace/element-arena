// Dev only: two real Lobbies in turn, one with nobody home, one with all.
import { appendFileSync } from "node:fs";
import { test, type Page } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
test("two", async ({ browser }) => {
  test.setTimeout(900_000);
  const open = async (home: readonly any[]) => { const { page, context } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: home as any }, "en", "club", async (p: Page) => { if (process.env.LOW) await p.addInitScript(() => localStorage.setItem("ea-graphics", "low")); }); const cdp = await context.newCDPSession(page); await cdp.send("Performance.enable"); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); return { page, cdp, context }; };
  const two = { none: await open([]), all: await open(DEN_KEEPER_IDS) }, rows: Record<string, number[][]> = { none: [], all: [] };
  const metrics = async (c: any) => Object.fromEntries((await c.send("Performance.getMetrics")).metrics.map((m: any) => [m.name, m.value]));
  const look = async (n: "none" | "all") => {
    const { page, cdp } = two[n]; await page.bringToFront(); await page.waitForTimeout(700);
    const m0 = await metrics(cdp);
    const [f, ms, k] = await (page as Page).evaluate(() => new Promise<number[]>((done) => { let k = 0, sum = 0; const t0 = performance.now(); const step = (t: number) => { k++; if (k % 20 === 0) sum += document.getAnimations().filter((a) => a.playState === "running" && ((a.effect as KeyframeEffect).target as Element)?.closest?.(".dk")).length; if (t - t0 < 2500) requestAnimationFrame(step); else done([k, t - t0, sum / Math.floor(k / 20)]); }; requestAnimationFrame(step); }));
    const m1 = await metrics(cdp);
    rows[n].push([(1000 * f) / ms, ...["TaskDuration", "RecalcStyleDuration", "ScriptDuration", "LayoutDuration"].map((x) => (1000 * (m1[x] - m0[x])) / f), k]);
  };
  for (let i = 0; i < Number(process.env.ROUNDS ?? 30); i++) for (const n of i % 2 ? (["none", "all"] as const) : (["all", "none"] as const)) await look(n);
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length, se = (d: number[]) => Math.sqrt(mean(d.map((x) => (x - mean(d)) ** 2)) / d.length);
  let out = "state     fps   task  style script layout running\n";
  for (const n of ["none", "all"]) out += n.padEnd(8) + rows[n][0].map((_, i) => mean(rows[n].map((x) => x[i])).toFixed(2).padStart(7)).join("") + "\n";
  const d = (i: number) => rows.all.map((x, k) => x[i] - rows.none[k][i]);
  out += `costs ${(-mean(d(0))).toFixed(1)} ± ${se(d(0)).toFixed(1)} fps, ${mean(d(1)).toFixed(2)} ± ${se(d(1)).toFixed(2)} ms\n`;
  appendFileSync(process.env.FR_OUT!, out);
});
