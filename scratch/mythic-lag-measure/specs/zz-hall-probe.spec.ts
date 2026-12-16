import { expect, test } from "@playwright/test";
import { openHub, openRaidHall } from "./helpers";
// SCRATCH: what in the raid hall changes height after it opens, on a slow page?
test("hall settles", async ({ browser }) => {
  test.setTimeout(240_000);
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
  const page = await context.newPage();
  await openHub(page);
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.RATE ?? 6) });
  await page.evaluate(() => {
    const w = window as any;
    w.__log = [];
    const t0 = performance.now();
    const tick = () => {
      const grid = document.querySelector(".rh-grid") as HTMLElement | null;
      if (grid) {
        let s: HTMLElement | null = grid.firstElementChild as HTMLElement;
        while (s) {
          const o = getComputedStyle(s).overflowY;
          if ((o === "auto" || o === "scroll") && s.scrollHeight - s.clientHeight > 4) break;
          s = s.parentElement;
        }
        const row: any = { t: Math.round(performance.now() - t0), scroller: s ? `${s.tagName}.${s.className.split(" ")[0]}` : "-", over: s ? s.scrollHeight - s.clientHeight : -1, sh: s?.scrollHeight, ch: s?.clientHeight };
        row.parts = [...(s ?? grid).querySelectorAll(":scope > *, .rh-grid, .rh-grid > *")].slice(0, 14).map((e) => `${(e as HTMLElement).className.split(" ")[0]}:${Math.round(e.getBoundingClientRect().height * 10) / 10}`).join(" ");
        row.fonts = (document as any).fonts.status;
        const last = w.__log[w.__log.length - 1];
        if (!last || last.over !== row.over || last.parts !== row.parts || last.fonts !== row.fonts) w.__log.push(row);
      }
      if (performance.now() - t0 < 9000) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  await openRaidHall(page);
  await expect(page.locator(".rh-grid")).toBeVisible();
  await page.waitForTimeout(6000);
  const log = await page.evaluate(() => (window as any).__log);
  for (const r of log) console.log("HALL", JSON.stringify(r));
  await context.close();
});
