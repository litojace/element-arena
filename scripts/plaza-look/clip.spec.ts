// A walk through the Plaza, recorded (LOOK=clip; playwright.config.ts here
// says how to run it) into LOOK_OUT/clip: record.ts says how to make the film.
import { test } from "@playwright/test";
import { openPlaza } from "../../tests/visual/helpers";
import { record } from "./record";

const OUT = (process.env.LOOK_OUT ?? "test-results/plaza-look/shots") + "/clip";
const SETS = process.env.LOOK?.split(",") ?? [];

/** The walk: which keys are held, and for how long (ms). */
const WALK: [string[], number][] = [
  [["w"], 2200],
  [["a"], 2600],
  [["w", "a"], 1200],
  [["d"], 3200],
  [["s", "d"], 1400],
];

test("plaza clip", async ({ browser }) => {
  test.skip(!SETS.includes("clip"));
  const ctx = await browser.newContext({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  await openPlaza(page);
  await page.evaluate(() => {
    const w = window as any;
    w.__plazaPosition(1350, 1120);
    w.__plaza.place({ x: 1350, y: 1120, vx: 0, vy: 0 });
  });
  await page.waitForTimeout(1500);
  const layer = page.locator(".plaza-layer");
  await layer.focus().catch(() => {});
  await record(page, OUT, { width: 1688, height: 780 }, async () => {
    for (const [keys, ms] of WALK) {
      for (const k of keys) await page.keyboard.down(k);
      await page.waitForTimeout(ms);
      for (const k of keys) await page.keyboard.up(k);
    }
    await page.waitForTimeout(300);
  });
  await ctx.close();
});
