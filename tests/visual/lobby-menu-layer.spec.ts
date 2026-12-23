import { expect, test, type Page } from "@playwright/test";
import { openLobby } from "./helpers";
import { decodePng } from "./png";

// The Lobby's menu lies over the stage: a wide entrance or victory (Feather
// Fall, Sweet Dreams, Level Up) passes behind it, never over its icons and
// words. Checked with every live fighter's canvas filled with one flat
// green, wearing the widest looks: green shows beside the menu, none on it.
const WIDEST = "sweet-dreams";
const ME = "11111111-1111-4111-8111-111111111111";
const PAL = "33333333-3333-4333-8333-333333333333";
const STAGES = ".lobby-fighter-art, .lobby-member-art";

/** The page's pixels on the menu's black strip, and just past its stripe. */
async function lookAtMenu(page: Page) {
  // Its slanted right edge, at the top and the bottom of the screen.
  const [top, bottom] = await page.evaluate(() => {
    const strip = getComputedStyle(
      document.querySelector(".lobby-layer")!,
      "::after",
    ).clipPath;
    const corners = strip
      .split(",")
      .map((corner) => parseFloat(corner.trim().replace("polygon(", "")));
    return [corners[1], corners[2]];
  });
  const { width, height, data } = decodePng(await page.screenshot());
  const seen = { greenOnMenu: 0, greenBeside: 0, creamOnMenu: 0 };
  for (let y = 0; y < height; y++) {
    const edge = top + ((bottom - top) * y) / height;
    for (let x = 0; x < edge + 80; x++) {
      const [r, g, b] = data.subarray((y * width + x) * 4);
      const green = g > 200 && r < 60 && b < 60;
      if (x < edge - 1) {
        if (green) seen.greenOnMenu++;
        if (r > 200 && g > 200 && b > 180) seen.creamOnMenu++;
      } else if (green) seen.greenBeside++;
    }
  }
  return seen;
}

/** Fills every live fighter's canvas, once its rig is there. */
async function paintStages(page: Page, count: number) {
  await expect(page.locator(`:is(${STAGES}).is-ready`)).toHaveCount(count, {
    timeout: 40_000,
  });
  await page.addStyleTag({
    content: `:is(${STAGES}) > canvas { background: #00ff00 !important; }`,
  });
}

for (const [width, height] of [
  [667, 375],
  [844, 390],
  [1280, 720],
])
  test(`the menu lies over the stage at ${width}x${height}`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width, height },
    });
    try {
      const page = await context.newPage();
      await page.addInitScript((victory) => {
        (window as any).__raids = {
          stats: {},
          unlocked: [],
          cosmetics: [victory],
          earned: [],
          loadout: { victory },
        };
      }, WIDEST);
      await openLobby(page);
      await paintStages(page, 1);
      const alone = await lookAtMenu(page);
      expect(alone.greenBeside, "the canvas reaches the menu").toBeGreaterThan(
        500,
      );
      expect(alone.greenOnMenu).toBe(0);
      expect(alone.creamOnMenu, "its icons and words show").toBeGreaterThan(
        500,
      );

      // With a friend beside you the menu folds to its icons.
      await page.evaluate(
        ([me, pal, victory]) =>
          (window as any).__sock.fire("party", {
            code: "PARTYE",
            leader: me,
            members: [
              { id: me, name: "tester", character: "voltkit" },
              { id: pal, name: "Pal", character: "tidefin", look: { victory } },
            ],
          }),
        [ME, PAL, WIDEST],
      );
      await expect(page.locator(".lobby-layer.is-folded")).toBeVisible();
      await paintStages(page, 2);
      const party = await lookAtMenu(page);
      expect(party.greenBeside, "a canvas reaches the menu").toBeGreaterThan(
        500,
      );
      expect(party.greenOnMenu).toBe(0);
      expect(party.creamOnMenu, "its icons show").toBeGreaterThan(100);
    } finally {
      await context.close();
    }
  });
