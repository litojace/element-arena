// Dev only: main-thread ms a frame, state by state, in a shuffled turn.
import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
const off = (sel: string) => `.den-keepers ${sel}{animation:none!important}`;
const ALL: Record<string, string> = {
  none: "/*noacts*/#lobby-keepers{display:none!important}",
  frozen: "/*noacts*/" + off(".dk-group"),
  oneloop: "/*noacts*/" + off(".dk-group:not(.dk-doze)"),
  loops: "/*noacts*/",
  acts: off(".dk-group"),
  all: "",
};
test("parts", async ({ browser }) => {
  test.setTimeout(900_000);
  const { context, page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS });
  await page.evaluate(() => { const s = document.createElement("style"); s.id = "fr"; document.head.append(s);
    const animate = Element.prototype.animate; Element.prototype.animate = function (k: any, t: any) { if ((document.getElementById("fr")?.textContent ?? "").includes("noacts") && this.closest(".dk")) return animate.call(this, null, 1); return animate.call(this, k, t); }; });
  await page.waitForTimeout(3000);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const names = (process.env.STATES ?? Object.keys(ALL).join(",")).split(","), rows: Record<string, number[][]> = {};
  const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  for (let i = 0; i < Number(process.env.ROUNDS ?? 24); i++) for (const n of [...names].sort(() => Math.random() - 0.5)) {
    await page.evaluate((c) => (document.getElementById("fr")!.textContent = c), ALL[n]);
    await page.waitForTimeout(n === "none" || n === "all" ? 300 : 900);
    const m0 = await metrics();
    const [f, ms] = await page.evaluate(() => new Promise<[number, number]>((done) => { let k = 0; const t0 = performance.now(); const step = (t: number) => { k++; if (t - t0 < 1500) requestAnimationFrame(step); else done([k, t - t0]); }; requestAnimationFrame(step); }));
    const m1 = await metrics();
    (rows[n] ??= []).push([(1000 * f) / ms, ...["TaskDuration", "RecalcStyleDuration", "ScriptDuration", "LayoutDuration"].map((k) => (1000 * (m1[k] - m0[k])) / f)]);
  }
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length;
  let out = "state     fps  task  style  script  layout  (ms a frame) ± of task over none\n";
  for (const n of names) { const r = rows[n], d = r.map((x, i) => x[1] - rows[names[0]][i][1]), m = mean(d); out += n.padEnd(8) + r[0].map((_, i) => mean(r.map((x) => x[i])).toFixed(2).padStart(7)).join("") + `   +${m.toFixed(2)} ± ${Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / d.length).toFixed(2)}\n`; }
  appendFileSync(process.env.FR_OUT!, out);
  await context.close();
});
