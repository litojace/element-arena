// Dev only: main-thread ms a frame in half-second windows, state by state.
import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
test("pairs", async ({ browser }) => {
  test.setTimeout(900_000);
  const { context, page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS });
  await page.waitForTimeout(4000);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const names = (process.env.STATES ?? "none,all").split(","), rows: Record<string, number[][]> = {};
  const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  for (let i = 0; i < Number(process.env.ROUNDS ?? 80); i++) for (const n of [...names].sort(() => Math.random() - 0.5)) {
    await page.evaluate((n) => {
      const w = window as any, box = document.getElementById("lobby-keepers")!;
      for (const a of w.__held ?? []) a.play(); w.__held = [];
      box.style.display = n === "none" ? "none" : "";
      if (n === "none" || n === "paused" || n === "noloops") w.__held = document.getAnimations().filter((a) => a.playState === "running" && ((a.effect as KeyframeEffect).target as Element)?.closest?.(".dk") && (n !== "noloops" || (a as any).animationName));
      for (const a of w.__held) a.pause();
    }, n);
    await page.waitForTimeout(180);
    const m0 = await metrics();
    const [f, ms, k] = await page.evaluate(() => new Promise<number[]>((done) => { let k = 0; const t0 = performance.now(); const step = (t: number) => { k++; if (t - t0 < 500) requestAnimationFrame(step); else done([k, t - t0, document.getAnimations().filter((a) => a.playState === "running" && ((a.effect as KeyframeEffect).target as Element)?.closest?.(".dk")).length]); }; requestAnimationFrame(step); }));
    const m1 = await metrics();
    (rows[n] ??= []).push([(1000 * f) / ms, ...["TaskDuration", "RecalcStyleDuration", "ScriptDuration", "LayoutDuration"].map((k) => (1000 * (m1[k] - m0[k])) / f), k]);
  }
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
  let out = "state     fps   task  style script layout running | task over " + names[0] + "\n";
  for (const n of names) { const r = rows[n], d = r.map((x, i) => x[1] - rows[names[0]][i][1]), m = mean(d); out += n.padEnd(8) + r[0].map((_, i) => mean(r.map((x) => x[i])).toFixed(2).padStart(7)).join("") + `   +${m.toFixed(2)} ± ${Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / d.length).toFixed(2)}\n`; }
  appendFileSync(process.env.FR_OUT!, out);
  await context.close();
});
