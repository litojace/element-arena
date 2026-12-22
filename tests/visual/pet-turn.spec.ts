import { expect, test, type Page } from "@playwright/test";
import { openPlaza, snap } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * A pet turns the way it walks, as its fighter does (owner, 4 Dec: "làm
 * pet đủ góc và hướng như tướng luôn, tướng đi hướng nào nó đi theo
 * hướng đó"): its back walking up the screen, its side walking across
 * (mirrored for the right), its face walking down and again once it
 * stands a moment (pets/pet-art.ts draws all three; plaza-pets.ts picks).
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  {
    name: "852x393-island",
    width: 852,
    height: 393,
    phone: true,
    island: true,
  },
  { name: "1280x720", width: 1280, height: 720, phone: false },
];

/**
 * Every view your pet showed since the last call, as `view:flip:drawn`
 * (`drawn`: in parts, by its rig's own view, or as one picture). Recorded
 * each frame in the page: CI's slow renderer may look late.
 */
const watch = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    w.__petViews = new Set();
    if (w.__petWatch) return;
    w.__petWatch = true;
    const look = () => {
      const pet = w.__plaza.P.pet;
      if (pet?.ready)
        w.__petViews.add(
          `${pet.view}:${pet.flip ? "right" : "left"}:${pet.rigged ? pet.anim.view : "flat"}`,
        );
      requestAnimationFrame(look);
    };
    look();
  });
const seen = (page: Page) =>
  page.evaluate(() => [...(window as any).__petViews] as string[]);

/**
 * Hold a key until your pet shows `want`. On a miss, the failure lists
 * every view it showed and where you and it stood (`you:` and `pet:`,
 * `moving`), so a run on CI says what happened instead of just "false".
 */
async function walk(page: Page, key: string, want: RegExp) {
  await watch(page);
  await page.keyboard.down(key);
  await expect
    .poll(
      async () => [
        ...(await seen(page)),
        ...(await page.evaluate(() => {
          const P = (window as any).__plaza.P;
          return [
            `you:${Math.round(P.x)},${Math.round(P.y)}`,
            `pet:${Math.round(P.pet.x)},${Math.round(P.pet.y)}${P.pet.moving ? ":moving" : ""}`,
          ];
        })),
      ],
      { timeout: 30_000 },
    )
    .toContainEqual(expect.stringMatching(want));
}

for (const size of SIZES)
  test(`your pet turns the way it walks: back, side, face (${size.name})`, async ({
    browser,
  }, info) => {
    test.setTimeout(150_000);
    const ctx = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      isMobile: size.phone,
      hasTouch: size.phone,
    });
    try {
      const page = await ctx.newPage();
      const errors = await openPlaza(page);
      if (size.island) await setInsets(page, ISLAND);
      // A Comet King Quillpup (a crown with a trail: it turns with its
      // head), on the open path south of the fountain.
      await page.evaluate(() => {
        const w = window as any;
        w.__plazaPosition(1350, 1560);
        w.__plazaWorld.updateProfile("local", {
          pet: { species: "quillpup", skin: "pet-quillpup-cometking" },
        });
      });
      await expect
        .poll(
          () =>
            page.evaluate(() => {
              const pet = (window as any).__plaza.P.pet;
              return !!pet?.ready && pet.rigged;
            }),
          { timeout: 20_000 },
        )
        .toBe(true);
      // Standing: its face.
      await expect
        .poll(() => page.evaluate(() => (window as any).__plaza.P.pet.view))
        .toBe("front");
      const layer = page.locator(".plaza-layer");
      await layer.focus();

      // Up: its back, part by part in its back view. The open path runs
      // only from y 1630 to the fountain at 1000, a couple of seconds'
      // walk: on CI's slow renderer the pet could still be trotting in
      // from its spot beside you when you reach the fountain (#998,
      // 6 Dec). Up to three walks up from the bottom of the path, each
      // watched to the fountain.
      for (let tries = 0; ; tries++) {
        await page.evaluate(() => (window as any).__plazaPosition(1350, 1630));
        await page.waitForTimeout(400);
        await layer.focus();
        await watch(page);
        await page.keyboard.down("w");
        await expect
          .poll(
            async () =>
              (await seen(page)).some((v) => /^back:\w+:back$/.test(v)) ||
              (await page.evaluate(() => (window as any).__plaza.P.y)) < 1012,
            { timeout: 30_000 },
          )
          .toBe(true);
        // At the fountain, its last look: a moment more for its turn.
        await page.waitForTimeout(300);
        if ((await seen(page)).some((v) => /^back:\w+:back$/.test(v))) break;
        await page.keyboard.up("w");
        if (tries === 2) await walk(page, "w", /^back:\w+:back$/);
      }
      await snap(page, info, `pet-turn-up-${size.name}`);
      await page.keyboard.up("w");
      // Across to the right, then the left: its side, mirrored.
      await walk(page, "d", /^side:right:side$/);
      await snap(page, info, `pet-turn-right-${size.name}`);
      await page.keyboard.up("d");
      await walk(page, "a", /^side:left:side$/);
      await snap(page, info, `pet-turn-left-${size.name}`);
      await page.keyboard.up("a");
      // Down: its face.
      await walk(page, "s", /^front:\w+:front$/);
      await page.keyboard.up("s");
      // Stopped: its face again within a moment.
      await expect
        .poll(() => page.evaluate(() => (window as any).__plaza.P.pet.view))
        .toBe("front");
      await snap(page, info, `pet-turn-still-${size.name}`);
      expect(errors).toEqual([]);
    } finally {
      await ctx.close();
    }
  });
