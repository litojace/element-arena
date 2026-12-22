import { appendFileSync } from "node:fs";
import { test } from "@playwright/test";
import { openLobby, skipTour } from "./helpers";
const ALL = ["grumblecrag","tidewyrm","gloomshade","somnara","prismatail","emberwing","storm-twins"];
const BODY = ["grumblecrag","tidewyrm","gloomshade","somnara","prismatail","emberwing","fizz","crackle"];
const hide = (n: number) => BODY.slice(n).map((id) => `.dk[data-keeper="${id}"]{display:none!important}`).join("");
const off = (...c: string[]) => c.map((x) => `.den-keepers .${x}{animation:none!important}`).join("");
const STATES: Record<string, string> = { "0": "#lobby-keepers{display:none!important}", frozen: "/*noacts*/.den-keepers *{animation:none!important}", loops: "/*noacts*/", acts: ".den-keepers *{animation:none!important}", all: "" };
for (const den of (process.env.FR_DENS ?? "club").split(","))
  test(`frames ${den}`, async ({ browser }) => {
    test.setTimeout(500_000);
    const context = await browser.newContext({ viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript(({ den, ids }) => {
      const animate = Element.prototype.animate; Element.prototype.animate = function (k: any, t: any) { if ((document.getElementById("fr")?.textContent ?? "").includes("noacts") && this.closest(".dk")) return animate.call(this, null, 1); return animate.call(this, k, t); };
      (window as any).__dens = { den, owned: ["cabin", "roof", "space"] };
      (window as any).__keepers = { friends: ids, home: ids, waiting: [] };
    }, { den, ids: ALL });
    await openLobby(page);
    await page.evaluate(() => { const s = document.createElement("style"); s.id = "fr"; document.head.append(s); });
    await page.waitForTimeout(3000);
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await cdp.send("Performance.enable");
    const read = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
    const got: Record<string, number[][]> = {};
    const names = Object.keys(STATES);
    for (let round = 0; round < 9; round++)
      for (const name of round % 2 ? [...names].reverse() : names) {
        await page.evaluate((css) => (document.getElementById("fr")!.textContent = css), STATES[name]);
        await page.waitForTimeout(700);
        const a = await read();
        const f = await page.evaluate(() => new Promise<number[]>((done) => {
          const gaps: number[] = []; let last = performance.now(); const t0 = last;
          const step = (now: number) => { gaps.push(now - last); last = now; if (now - t0 < 5000) requestAnimationFrame(step); else done(gaps.slice(2)); };
          requestAnimationFrame(step);
        }));
        const b = await read(); console.log(name, (1000 * f.length / f.reduce((s, x) => s + x, 0)).toFixed(1), await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("#lobby-keepers .dk")].filter((e) => e.getAnimations().length).map((e) => e.dataset.keeper + ":" + e.dataset.view).join()));
        const per = (k: string) => ((b[k] - a[k]) * 1000) / f.length;
        if (round) (got[name] ??= []).push([(1000 * f.length) / f.reduce((s, x) => s + x, 0), per("TaskDuration"), per("RecalcStyleDuration"), f.sort((x, y) => x - y)[Math.floor(f.length * 0.95)]]);
      }
    const med = (v: number[]) => { const s = [...v].sort((x, y) => x - y), m = s.length >> 1; return (s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2).toFixed(1); };
    const loops = await page.evaluate(() => [document.querySelector("#lobby-keepers")!.getAnimations({ subtree: true }).length, document.getAnimations().length]);
    let out = `FR ${den} loops ${loops}\n`;
    for (const name of names) out += `FR ${den} ${name.padEnd(11)} fps ${med(got[name].map((r) => r[0]))} task ${med(got[name].map((r) => r[1]))} style ${med(got[name].map((r) => r[2]))} p95 ${med(got[name].map((r) => r[3]))}\n`;
    appendFileSync(process.env.FR_OUT!, out);
    await context.close();
  });
