// Pictures of the Plaza from the real game (playwright.config.ts here says
// how to run it). Each view stands you at a spot and lets the camera settle
// on you; the HUD stays, as a player sees it.
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openPlaza } from "../../tests/visual/helpers";

const OUT = process.env.LOOK_OUT ?? "test-results/plaza-look/shots";
const SETS = process.env.LOOK?.split(",").filter(Boolean) ?? [
  "wide",
  "close",
  "night",
  "whole",
];

/** The phones and desktop CLAUDE.md asks for (852×393: Dynamic Island). */
const SIZES = [
  { name: "667x375", width: 667, height: 375, scale: 2 },
  { name: "844x390", width: 844, height: 390, scale: 2 },
  { name: "852x393", width: 852, height: 393, scale: 2 },
  { name: "1440x900", width: 1440, height: 900, scale: 1 },
];

/** Each area of the Plaza, where you stand to see it (world px). */
const AREAS: Record<string, [number, number]> = {
  square: [1350, 1100],
  fountain: [1350, 1010],
  stage: [1350, 560],
  photo: [1010, 600],
  cafe: [1745, 590],
  pitch: [2280, 930],
  track: [540, 960],
  leader: [260, 660],
  pond: [2150, 1420],
  board: [1080, 1320],
  gate: [1350, 1560],
  north: [1350, 90],
  west: [70, 1100],
  east: [2640, 760],
  south: [700, 1650],
};

async function standAt(page: Page, x: number, y: number, tod: number) {
  await page.evaluate(
    ([x, y, tod]) => {
      const w = window as any;
      // The harness's server first, or it puts you back where it had you.
      w.__plazaPosition(x, y);
      w.__plaza.place({ x, y, vx: 0, vy: 0 });
      w.__plaza.setTod(tod);
    },
    [x, y, tod],
  );
  // The camera eases to you: give it time, then a few frames more.
  await page.waitForTimeout(1600);
}

async function open(page: Page, size: (typeof SIZES)[number]) {
  await page.setViewportSize({ width: size.width, height: size.height });
  await openPlaza(page);
}

for (const size of SIZES) {
  test(`plaza ${size.name}`, async ({ browser }) => {
    test.skip(
      !SETS.some((s) =>
        [
          "wide",
          "night",
          "close",
          "nightclose",
          "golden",
          "fountain",
          "shade",
        ].includes(s),
      ),
    );
    const ctx = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      deviceScaleFactor: size.scale,
      hasTouch: size.scale > 1,
      isMobile: false,
    });
    const page = await ctx.newPage();
    await open(page, size);
    mkdirSync(OUT, { recursive: true });
    const shot = (name: string) =>
      page.screenshot({ path: `${OUT}/${name}-${size.name}.png` });
    if (SETS.includes("wide")) {
      await standAt(page, ...AREAS.square, 0.42);
      await shot("wide-day");
    }
    if (SETS.includes("night")) {
      await standAt(page, ...AREAS.square, 0.02);
      await shot("wide-night");
      await standAt(page, ...AREAS.stage, 0.02);
      await shot("stage-night");
    }
    // Close-ups at one phone size and the desktop.
    if (SETS.includes("close") && ["844x390", "1440x900"].includes(size.name))
      for (const [name, [x, y]] of Object.entries(AREAS)) {
        if (name === "square") continue;
        await standAt(page, x, y, 0.42);
        await shot(`area-${name}`);
      }
    // The fountain by day and night, at the desktop (its water close up).
    if (SETS.includes("fountain") && size.name === "1440x900")
      for (const [when, tod] of [
        ["day", 0.42],
        ["night", 0.02],
      ] as const) {
        await standAt(page, ...AREAS.fountain, tod);
        await shot(`fountain-${when}`);
      }
    // You between the bench and the orange tree east of the square: your
    // shadow beside theirs (the sun is overhead for both).
    if (SETS.includes("shade") && ["844x390", "1440x900"].includes(size.name))
      for (const [when, tod] of [
        ["day", 0.42],
        ["night", 0.02],
      ] as const) {
        await standAt(page, 1655, 1250, tod);
        await shot(`shade-${when}`);
      }
    // The golden hour, at one phone size.
    if (SETS.includes("golden") && size.name === "844x390") {
      await standAt(page, ...AREAS.square, 0.73);
      await shot("wide-golden");
      await standAt(page, ...AREAS.pond, 0.73);
      await shot("golden-pond");
    }
    // Every area by night too, at one phone size (the painted day under
    // the live night must still read).
    if (SETS.includes("nightclose") && size.name === "844x390")
      for (const [name, [x, y]] of Object.entries(AREAS)) {
        if (name === "square") continue;
        await standAt(page, x, y, 0.02);
        await shot(`night-${name}`);
      }
    await ctx.close();
  });
}

test("plaza whole", async ({ browser }) => {
  test.skip(!SETS.includes("whole"));
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  await open(page, SIZES[3]);
  mkdirSync(OUT, { recursive: true });
  // As far out as the Plaza zooms, from four corners.
  const range = await page.evaluate(() => (window as any).__plaza.zoomRange());
  await page.evaluate(
    (f) => (window as any).__plaza.setZoom(f),
    range.min / range.base,
  );
  for (const [name, [x, y]] of Object.entries({
    nw: [700, 450],
    ne: [2000, 450],
    sw: [700, 1250],
    se: [2000, 1250],
  })) {
    await standAt(page, x, y, 0.42);
    await page.screenshot({ path: `${OUT}/whole-${name}.png` });
  }
  await ctx.close();
});
