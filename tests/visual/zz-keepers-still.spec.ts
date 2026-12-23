// Dev only: every room with all eight at rest, for looking at.
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import { openAt, party, restAll, SIZES } from "./den-keepers-stage";
const OUT = process.env.STILLS!; mkdirSync(OUT, { recursive: true });
for (const den of process.env.KEEPER_DENS!.split(",")) for (const w of (process.env.WS ?? "667").split(",").map(Number)) for (const n of (process.env.NS ?? "1").split(",").map(Number))
  test(`${den} ${w} ${n}`, async ({ browser }) => {
    test.setTimeout(120_000);
    const made = browser.newContext.bind(browser);
    (browser as any).newContext = (o: any) => made({ ...o, deviceScaleFactor: 3 });
    const { page, context } = await openAt(browser, SIZES.find((s) => s.width === w)!, { friends: DEN_KEEPER_IDS, home: DEN_KEEPER_IDS }, "vi", den, async (p) => { await p.addInitScript(() => { let s = Number(0x2f); Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }); });
    (browser as any).newContext = made;
    if (n > 1) { await party(page, n, DEN_KEEPER_IDS, den); await page.waitForTimeout(1500); }
    if (process.env.LIVE) await page.waitForTimeout(Number(process.env.LIVE)); else await restAll(page);
    await page.waitForTimeout(500);
    await page.waitForFunction(() => !document.getAnimations().some((a) => a.playState === "running" && Number.isFinite(a.effect!.getComputedTiming().endTime as number) && ((a.effect as KeyframeEffect).target as Element)?.closest("#lobby-keepers")));
    await page.screenshot({ path: `${OUT}/${den}-${w}-${n}.png` });
    const at = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>("#lobby-keepers .dk")].map((e) => {
      const f = e.querySelector<HTMLElement>(".dk-at")!.getBoundingClientRect(), wall = ["wall", "peek"].includes(e.dataset.view!);
      const r = { left: f.left - 20, right: f.left + 20, top: f.top - (wall ? 20 : 45), bottom: f.top + (wall ? 20 : 5) };
      return { id: e.dataset.keeper, box: r && [r.left, r.top, r.right, r.bottom] };
    }));
    writeFileSync(`${OUT}/${den}-${w}-${n}.json`, JSON.stringify(at));
    await context.close();
  });
