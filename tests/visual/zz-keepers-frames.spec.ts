// Dev only: what they cost, in pairs: with them, without them, 3 s each, in turn.
import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openAt, SIZES } from "./den-keepers-stage";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
const CSS: Record<string, string> = { none: "#lobby-keepers{display:none!important}", all: "", quiet: ".den-keepers :is(.dk-breathe,.dk-soak,.dk-rise,.dk-sway){animation:none!important}" };
const [A, B] = (process.env.PAIR ?? "none,all").split(",");
test("frames", async ({ browser }) => {
  test.setTimeout(500_000);
  const { context, page } = await openAt(browser, SIZES[0], { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS });
  await page.evaluate(() => { const s = document.createElement("style"); s.id = "fr"; document.head.append(s); });
  await page.waitForTimeout(3000);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const look = async (css: string) => {
    await page.evaluate((c) => (document.getElementById("fr")!.textContent = c), css); await page.waitForTimeout(250);
    return page.evaluate(() => new Promise<number>((done) => { let n = 0; const t0 = performance.now(); const step = (t: number) => { n++; if (t - t0 < 1500) requestAnimationFrame(step); else done((1000 * (n - 1)) / (t - t0)); }; requestAnimationFrame(step); }));
  };
  const a: number[] = [], b: number[] = [];
  for (let i = 0; i < 80; i++) { if (i % 2) { b.push(await look(CSS[B])); a.push(await look(CSS[A])); } else { a.push(await look(CSS[A])); b.push(await look(CSS[B])); } }
  const mean = (v: number[]) => v.reduce((s, x) => s + x, 0) / v.length, d = a.map((x, i) => x - b[i]), m = mean(d), se = Math.sqrt(mean(d.map((x) => (x - m) ** 2)) / (d.length - 1));
  appendFileSync(process.env.FR_OUT!, `${A} ${mean(a).toFixed(1)} ${B} ${mean(b).toFixed(1)} fps, costs ${m.toFixed(1)} ± ${se.toFixed(1)}\n`);
  await context.close();
});
