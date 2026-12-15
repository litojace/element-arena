import { test } from "@playwright/test";
import { openPlaza } from "./helpers";
import { shopServer } from "./shop-server";
test.use({ viewport: { width: 1651, height: 1047 } });
test("plaza walk", async ({ page, browser }) => {
  test.setTimeout(300_000);
  await shopServer(page, { looks: { voltkit: { skin: "voltkit-goldmend", stage: 3 } }, pets: { pets: { quillpup: { adopted: true, trialUsed: true, powerUntil: null } }, skins: ["pet-quillpup-voidhowler"], active: "quillpup", wearing: { quillpup: "pet-quillpup-voidhowler" } } } as any);
  await page.addInitScript(() => { const w = window as any; w.__made = 0; const ce = document.createElement.bind(document); (document as any).createElement = (t: string, o?: any) => { if (t === "canvas") w.__made++; return ce(t, o); }; });
  await openPlaza(page);
  await page.waitForTimeout(3000);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.locator("#pz-cv").focus().catch(() => {});
  const out: any[] = [];
  for (const key of ["ArrowRight", "ArrowLeft"]) {
    await page.keyboard.down(key);
    await page.waitForTimeout(500);
    await browser.startTracing(page, { categories: ["devtools.timeline", "disabled-by-default-devtools.timeline"] });
    const made0 = await page.evaluate(() => (window as any).__made);
    const f = await page.evaluate(async () => { const f: number[] = []; let last = performance.now(); await new Promise<void>((r) => { const tick = (n: number) => { f.push(n - last); last = n; if (f.length < 61) requestAnimationFrame(tick); else r(); }; requestAnimationFrame(tick); }); return f.slice(1); });
    const ev = JSON.parse((await browser.stopTracing()).toString()).traceEvents;
    await page.keyboard.up(key);
    const made = (await page.evaluate(() => (window as any).__made)) - made0;
    const s = f.slice().sort((a, b) => a - b), q = (p: number) => Math.round(s[Math.min(s.length - 1, Math.floor(s.length * p))]);
    const script = ev.filter((e: any) => e.ph === "X" && e.name === "FireAnimationFrame").reduce((a: number, e: any) => a + e.dur, 0) / 1000 / f.length;
    out.push({ key, p50: q(0.5), p90: q(0.9), p99: q(0.99), over15xMedian: +(f.filter((g) => g > 1.5 * s[s.length >> 1]).length / f.length).toFixed(2), scriptMsPerFrame: +script.toFixed(1), canvasesMade: made });
  }
  console.log("WALK " + JSON.stringify(out));
});
