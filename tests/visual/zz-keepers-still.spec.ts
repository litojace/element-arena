// Dev only: every room with all eight at rest, for looking at.
import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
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
    await page.screenshot({ path: `${OUT}/${den}-${w}-${n}.png` });
    await context.close();
  });
