import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle } from "./helpers";
import { shopServer } from "./shop-server";
import { PET_FX_FRAME } from "../../apps/client/src/pets/pet-frame";
import { PET_SKINS } from "../../packages/shared/src/pets";

/**
 * A Mythical pet has room on the Shop's stage for all it does when picked
 * (LEAD, 25 Dec 2026): from its arrival to the end of its hello, nothing
 * solid it draws comes nearer than 4 px to the stage's top edge, where
 * World Seed's tree and Aurora Bloom's crystal were cut flat, and what it
 * stands on stays clear of its power's name below.
 */
const ROOM = 4;
const SIZES = [
  { name: "667x375", width: 667, height: 375 },
  { name: "844x390", width: 844, height: 390 },
  { name: "852x393", width: 852, height: 393 },
] as const;
const MYTHICALS = PET_SKINS.filter((s) => s.rarity === "mythical");
/** A test each: all six in one ran for most of the suite's budget. */
const SPECIES = [...new Set(MYTHICALS.map((s) => s.species))];
/** Comet King's star falls in from the sky, past the edge (s). */
const FALLS_IN = 0.5;
/**
 * A flier's hover bobs (pets/pet-gait.ts: a sine at 2.4 rad/s), 7 px up or
 * down here: each pet is picked twice, so that its bob is at its top as it
 * springs up in its arrival, then as it leaps in its hello (s).
 */
const HOVER_RATE = 2.4;
const HIGHEST_AT = [0.65, 2.3];
/** Its arrival (1.4 s), then its hello (up to about 2 s). */
const SECONDS = 3.6;

/** The stage's room, over and under the pet as drawn this frame (px). */
const room = (page: Page) =>
  page.evaluate((units) => {
    const canvas = document.querySelector<HTMLCanvasElement>(
      ".pet-stage-show .pet-stage-rig",
    )!;
    // Two pixels an art unit: enough for a crystal's tip, quick to read.
    const n = units * 2;
    const copy = document.createElement("canvas");
    copy.width = copy.height = n;
    const g = copy.getContext("2d", { willReadFrequently: true })!;
    g.drawImage(canvas, 0, 0, n, n);
    const { data } = g.getImageData(0, 0, n, n);
    // Solid art, not a light's fading edge.
    let top = 0;
    while (top < n) {
      let solid = false;
      for (let x = 0; x < n && !solid; x++)
        solid = data[(top * n + x) * 4 + 3]! > 110;
      if (solid) break;
      top++;
    }
    const at = canvas.getBoundingClientRect();
    const stage = document
      .querySelector(".pet-stage-show")!
      .closest(".pet-stage")!
      .getBoundingClientRect();
    return at.top + (top / n) * at.height - stage.top;
  }, PET_FX_FRAME.size);

for (const [size, species] of SIZES.flatMap((size) =>
  SPECIES.map((species) => [size, species] as const),
))
  test(`each Mythical ${species} arrives and says hello inside its stage at ${size.name}`, async ({
    browser,
  }) => {
    // About 35 s on a cloud container, most of it opening the game: twice
    // what a slow CI runner needs.
    test.setTimeout(180_000);
    const skins = MYTHICALS.filter((s) => s.species === species);
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      // (Read at two pixels an art unit: a sharper screen only costs time.)
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
    });
    try {
      const page = await context.newPage();
      await page.clock.install();
      await shopServer(page, { pets: { skins: [], active: null } } as never);
      await openLobby(page);
      await page.click('.lobby-rail [data-lobby-action="shop"]');
      await page.click('[data-ui-section="pets"]');
      await page.click(`[data-pet-species="${species}"]`);
      const least: Record<string, number> = {};
      const under: Record<string, number> = {};
      for (const [crest, skin] of HIGHEST_AT.flatMap((at) =>
        skins.map((skin) => [at, skin] as const),
      )) {
        await settle(page);
        // Its clock moves only in steps: every moment is looked at, however
        // slow this machine is.
        await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 200);
        const now = (await page.evaluate(() => performance.now())) / 1000;
        const turn = (2 * Math.PI) / HOVER_RATE;
        const wait = turn / 4 - crest - now;
        await page.clock.runFor(
          Math.round((((wait % turn) + turn) % turn) * 1000),
        );
        await page
          .locator(`.pet-grid button[data-pet-skin="${skin.id}"]`)
          .evaluate((tile) => (tile as HTMLElement).click());
        await expect
          .poll(
            async () => {
              await page.clock.runFor(1);
              return page
                .locator(
                  `.pet-stage-show .pet-art.is-rigged[data-pet-skin="${skin.id}"]`,
                )
                .count();
            },
            { timeout: 30_000 },
          )
          .toBe(1);
        least[skin.id] ??= Infinity;
        const from = skin.mythic!.entrance === "starfall" ? FALLS_IN : 0;
        for (let t = 0; t < SECONDS; t += 0.05) {
          await page.clock.runFor(50);
          if (t < from) continue;
          least[skin.id] = Math.min(least[skin.id]!, await room(page));
        }
        under[skin.id] = await page.evaluate(() => {
          const pet = document.querySelector<HTMLElement>(".pet-stage-pet")!;
          const box = pet.getBoundingClientRect();
          const floor = getComputedStyle(pet, "::before");
          const foot =
            box.top + parseFloat(floor.top) + parseFloat(floor.height) / 2;
          return (
            document.querySelector(".pet-stage-power")!.getBoundingClientRect()
              .top - foot
          );
        });
        await page.clock.resume();
      }
      for (const { id } of skins) {
        expect(least[id], `${id}: room over it`).toBeGreaterThanOrEqual(ROOM);
        expect(under[id], `${id}: room under its floor`).toBeGreaterThanOrEqual(
          0,
        );
      }
    } finally {
      await context.close();
    }
  });
