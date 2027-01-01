// The Plaza's places (places.ts) with six champions walking in each, to
// compare its pictures before and after a repaint (playwright.config.ts here
// says how to run it). For a place, say the corner by the fountain:
//   LOOK=corner        every screen by day; 844x390 also at night, at the
//                      golden hour, on Low and with Reduce motion
//   LOOK=corner-words  by day in Vietnamese and Spanish, on a small phone
//                      and a desktop: the boards' and the ground's words
//   LOOK=corner-clip   8 seconds of it by day, at the golden hour and at
//                      night, for film (record.ts)
//   LOOK=corner-solid  what the game holds solid and where a tap acts, laid
//                      over the picture (solid.ts)
import { expect, test, type Browser, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openPlaza } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { bringCrowd } from "./crowd";
import { PLACES, type Place } from "./places";
import { record } from "./record";
import { drawSolid } from "./solid";

const OUT = process.env.LOOK_OUT ?? "test-results/plaza-look/shots";
const SETS = process.env.LOOK?.split(",") ?? [];
const PHONE = { width: 844, height: 390, scale: 2 };
/** The time of day, as the Plaza counts it. */
const HOURS = { day: 0.42, golden: 0.73, night: 0.02 };
const SIZES = [
  { width: 667, height: 375, scale: 2 },
  PHONE,
  { width: 852, height: 393, scale: 2 },
  { width: 1440, height: 900, scale: 1 },
];

async function open(
  browser: Browser,
  place: Place,
  size: typeof PHONE,
  settings: { graphics?: string; calm?: boolean; language?: string } = {},
) {
  const ctx = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: size.scale,
    hasTouch: size.scale > 1,
    reducedMotion: settings.calm ? "reduce" : null,
  });
  const page = await ctx.newPage(),
    { here, crowd } = PLACES[place];
  if (settings.graphics)
    await page.addInitScript(
      (g) => localStorage.setItem("ea-graphics", g),
      settings.graphics,
    );
  if (settings.language)
    await page.addInitScript(
      (l) => localStorage.setItem("ea-locale", l),
      settings.language,
    );
  await openPlaza(page);
  if (size.width === 852) await setInsets(page, ISLAND);
  await page.evaluate(([x, y]) => {
    const w = window as any;
    w.__plazaPosition(x, y);
    w.__plaza.place({ x, y, vx: 0, vy: 0 });
  }, here);
  await bringCrowd(page, crowd);
  await expect
    .poll(() => page.evaluate(() => (window as any).__plaza.others.size))
    .toBeGreaterThanOrEqual(crowd.length);
  // The camera eases to you, and each champion's picture is painted.
  await page.waitForTimeout(3500);
  return page;
}

async function shot(page: Page, place: Place, name: string, tod = HOURS.day) {
  await page.evaluate((t) => (window as any).__plaza.setTod(t), tod);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/${place}/${name}.png` });
}

test.beforeAll(() => {
  for (const place of Object.keys(PLACES))
    mkdirSync(`${OUT}/${place}`, { recursive: true });
});

for (const place of Object.keys(PLACES) as Place[]) {
  for (const size of SIZES)
    test(`${place} ${size.width}x${size.height}`, async ({ browser }) => {
      test.skip(!SETS.includes(place));
      const page = await open(browser, place, size),
        name = `${size.width}x${size.height}`;
      await shot(page, place, `day-${name}`);
      if (size === PHONE) {
        await shot(page, place, `golden-${name}`, HOURS.golden);
        await shot(page, place, `night-${name}`, HOURS.night);
      }
      await page.context().close();
    });

  for (const [name, settings] of Object.entries({
    low: { graphics: "low" },
    medium: { graphics: "medium" },
    calm: { calm: true },
  }))
    test(`${place} ${name}`, async ({ browser }) => {
      test.skip(!SETS.includes(place));
      const page = await open(browser, place, PHONE, settings);
      await shot(page, place, `${name}-844x390`);
      await page.context().close();
    });

  for (const language of ["vi", "es"])
    for (const size of [SIZES[0], SIZES[3]])
      test(`${place} words ${language} ${size.width}x${size.height}`, async ({
        browser,
      }) => {
        test.skip(!SETS.includes(`${place}-words`));
        const page = await open(browser, place, size, { language });
        await shot(page, place, `${language}-${size.width}x${size.height}`);
        await page.context().close();
      });

  test(`${place} solid`, async ({ browser }) => {
    test.skip(!SETS.includes(`${place}-solid`));
    const page = await open(browser, place, SIZES[3]);
    await drawSolid(page);
    await page.screenshot({
      path: `${OUT}/${place}/solid-1440x900.png`,
    });
    await page.context().close();
  });

  for (const [hour, tod] of Object.entries(HOURS))
    test(`${place} clip ${hour}`, async ({ browser }) => {
      test.skip(!SETS.includes(`${place}-clip`));
      const page = await open(browser, place, PHONE);
      await page.evaluate((t) => (window as any).__plaza.setTod(t), tod);
      await page.waitForTimeout(1000);
      await record(
        page,
        `${OUT}/${place}/clip-${hour}`,
        { width: 1688, height: 780 },
        () => page.waitForTimeout(8000),
      );
      await page.context().close();
    });
}
