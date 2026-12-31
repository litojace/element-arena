// One corner of the Plaza with six champions walking in it, to compare its
// pictures before and after a repaint (playwright.config.ts here says how to
// run it):
//   LOOK=corner       every screen by day; 844x390 also at night, at the
//                     golden hour, on Low and with Reduce motion
//   LOOK=corner-clip  8 seconds of it, for film (record.ts)
//   LOOK=solid        what the game holds solid and where a tap acts, laid
//                     over the picture (solid.ts)
import { expect, test, type Browser, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openPlaza } from "../../tests/visual/helpers";
import { ISLAND, setInsets } from "../../tests/visual/ui-measure";
import { bringCrowd, type Walker } from "./crowd";
import { record } from "./record";
import { drawSolid } from "./solid";

const OUT = process.env.LOOK_OUT ?? "test-results/plaza-look/shots";
const SETS = process.env.LOOK?.split(",") ?? [];
const HERE = [1350, 1110] as const;
const PHONE = { width: 844, height: 390, scale: 2 };
const SIZES = [
  { width: 667, height: 375, scale: 2 },
  PHONE,
  { width: 852, height: 393, scale: 2 },
  { width: 1440, height: 900, scale: 1 },
];

/** They pass behind and in front of the trees, the board, a bench, a bush,
 * a lamp and the fountain. */
const CROWD: readonly Walker[] = [
  {
    character: "voltkit",
    name: "Nova",
    beat: [
      [1010, 1222],
      [850, 1226],
      [840, 1150],
      [1010, 1150],
    ],
  },
  {
    character: "mossloth",
    name: "Biscuit",
    beat: [
      [1135, 1250],
      [1130, 1310],
      [960, 1310],
      [1130, 1310],
    ],
  },
  {
    character: "pyranda",
    name: "Miso",
    beat: [
      [1500, 1175],
      [1560, 1172],
      [1585, 1235],
      [1470, 1235],
    ],
  },
  {
    character: "lumoth",
    name: "Pip",
    beat: [
      [1590, 1075],
      [1640, 1140],
      [1540, 1060],
    ],
  },
  {
    character: "shadopus",
    name: "Juno",
    beat: [
      [1230, 1050],
      [1470, 1045],
    ],
  },
];

async function corner(
  browser: Browser,
  size: typeof PHONE,
  settings: { graphics?: string; calm?: boolean } = {},
) {
  const ctx = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    deviceScaleFactor: size.scale,
    hasTouch: size.scale > 1,
    reducedMotion: settings.calm ? "reduce" : null,
  });
  const page = await ctx.newPage();
  if (settings.graphics)
    await page.addInitScript(
      (g) => localStorage.setItem("ea-graphics", g),
      settings.graphics,
    );
  await openPlaza(page);
  if (size.width === 852) await setInsets(page, ISLAND);
  await page.evaluate(([x, y]) => {
    const w = window as any;
    w.__plazaPosition(x, y);
    w.__plaza.place({ x, y, vx: 0, vy: 0 });
  }, HERE);
  await bringCrowd(page, CROWD);
  await expect
    .poll(() => page.evaluate(() => (window as any).__plaza.others.size))
    .toBeGreaterThanOrEqual(CROWD.length);
  // The camera eases to you, and each champion's picture is painted.
  await page.waitForTimeout(3500);
  return page;
}

async function shot(page: Page, name: string, tod = 0.42) {
  await page.evaluate((t) => (window as any).__plaza.setTod(t), tod);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

test.beforeAll(() => {
  mkdirSync(OUT, { recursive: true });
});

for (const size of SIZES)
  test(`corner ${size.width}x${size.height}`, async ({ browser }) => {
    test.skip(!SETS.includes("corner"));
    const page = await corner(browser, size),
      name = `${size.width}x${size.height}`;
    await shot(page, `day-${name}`);
    if (size === PHONE) {
      await shot(page, `golden-${name}`, 0.73);
      await shot(page, `night-${name}`, 0.02);
    }
    await page.context().close();
  });

for (const [name, settings] of Object.entries({
  low: { graphics: "low" },
  medium: { graphics: "medium" },
  calm: { calm: true },
}))
  test(`corner ${name}`, async ({ browser }) => {
    test.skip(!SETS.includes("corner"));
    const page = await corner(browser, PHONE, settings);
    await shot(page, `${name}-844x390`);
    await page.context().close();
  });

test("corner solid", async ({ browser }) => {
  test.skip(!SETS.includes("solid"));
  const page = await corner(browser, SIZES[3]);
  await drawSolid(page);
  await page.screenshot({ path: `${OUT}/solid-1440x900.png` });
  await page.context().close();
});

test("corner clip", async ({ browser }) => {
  test.skip(!SETS.includes("corner-clip"));
  const page = await corner(browser, PHONE);
  await record(page, `${OUT}/corner-clip`, { width: 1688, height: 780 }, () =>
    page.waitForTimeout(8000),
  );
  await page.context().close();
});
