// Two places in the Plaza with six champions walking in each, to compare its
// pictures before and after a repaint (playwright.config.ts here says how to
// run it): the corner by the fountain (LOOK=corner, corner-clip, solid) and
// the houses over the running track (LOOK=houses, houses-clip, houses-solid):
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
const PHONE = { width: 844, height: 390, scale: 2 };
const SIZES = [
  { width: 667, height: 375, scale: 2 },
  PHONE,
  { width: 852, height: 393, scale: 2 },
  { width: 1440, height: 900, scale: 1 },
];

/** They pass behind and in front of the trees, the board, a bench, a bush,
 * a lamp and the fountain. */
const BY_THE_FOUNTAIN: readonly Walker[] = [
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

/** They pass before the doors, over the track, by the hurdles and a tree. */
const BY_THE_HOUSES: readonly Walker[] = (
  [
    [
      "voltkit",
      "Nova",
      [
        [560, 392],
        [760, 396],
      ],
    ],
    [
      "mossloth",
      "Biscuit",
      [
        [455, 372],
        [330, 380],
      ],
    ],
    [
      "pyranda",
      "Miso",
      [
        [640, 690],
        [800, 760],
      ],
    ],
    [
      "lumoth",
      "Pip",
      [
        [400, 700],
        [520, 670],
      ],
    ],
    [
      "shadopus",
      "Juno",
      [
        [860, 560],
        [760, 520],
      ],
    ],
  ] as const
).map(([character, name, beat]) => ({ character, name, beat }));

/** Where you stand, and who walks there. */
const PLACES = {
  corner: { here: [1350, 1110], crowd: BY_THE_FOUNTAIN, solid: "solid" },
  houses: { here: [600, 480], crowd: BY_THE_HOUSES, solid: "houses-solid" },
} as const;
type Place = keyof typeof PLACES;

async function open(
  browser: Browser,
  place: Place,
  size: typeof PHONE,
  settings: { graphics?: string; calm?: boolean } = {},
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

async function shot(page: Page, place: Place, name: string, tod = 0.42) {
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
        await shot(page, place, `golden-${name}`, 0.73);
        await shot(page, place, `night-${name}`, 0.02);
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

  test(`${place} solid`, async ({ browser }) => {
    test.skip(!SETS.includes(PLACES[place].solid));
    const page = await open(browser, place, SIZES[3]);
    await drawSolid(page);
    await page.screenshot({
      path: `${OUT}/${place}/solid-1440x900.png`,
    });
    await page.context().close();
  });

  test(`${place} clip`, async ({ browser }) => {
    test.skip(!SETS.includes(`${place}-clip`));
    const page = await open(browser, place, PHONE);
    await record(
      page,
      `${OUT}/${place}/clip`,
      { width: 1688, height: 780 },
      () => page.waitForTimeout(8000),
    );
    await page.context().close();
  });
}
